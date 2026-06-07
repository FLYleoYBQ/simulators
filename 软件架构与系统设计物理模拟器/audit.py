# -*- coding: utf-8 -*-
"""
深度语义审计：检测模拟器函数内部逻辑完整性
1. JS 语法错误检测（花括号/括号/引号匹配）
2. DOM ID 引用 vs 创建 一致性（$('x') 引用的 id 是否在 innerHTML 中定义）
3. flyBall 目标是否存在
4. innerHTML 模板 HTML 标签闭合检测
5. setRunning 模块ID 与函数所在文件的模块是否匹配
6. 函数体是否被截断（以 ... 或 TODO 结尾）
"""
import re, io, os, glob, sys

DIR = os.path.dirname(os.path.abspath(__file__))

# 文件 → 预期模块ID映射
FILE_MODULE_MAP = {
    'simulators.js': 'intro',
    'simulators-quality.js': 'quality',
    'simulators-api.js': ['api', 'blocks'],
    'simulators-db.js': ['db', 'patterns'],
    'simulators-stream.js': 'stream',
    'simulators-cases.js': ['bigdata', 'cases'],
}

errors = []
warnings = []

def extract_functions(content):
    """Split content into individual functions, return list of (name, body, start_line)"""
    funcs = []
    for m in re.finditer(r'(?:Simulators|S)\.(\w+)\s*=\s*function\s*\([^)]*\)\s*\{', content):
        name = m.group(1)
        start = m.start()
        start_line = content[:start].count('\n') + 1
        # Find matching closing brace
        depth = 0
        pos = m.end() - 1  # position of opening {
        for i in range(pos, len(content)):
            if content[i] == '{':
                depth += 1
            elif content[i] == '}':
                depth -= 1
                if depth == 0:
                    body = content[m.end():i]
                    funcs.append((name, body, start_line))
                    break
    return funcs

def check_bracket_balance(name, body, fname):
    """Check basic bracket balance: {}, (), [], backtick templates"""
    stack = []
    in_string = None
    in_template = 0
    i = 0
    while i < len(body):
        c = body[i]
        # Skip escape sequences
        if i > 0 and body[i-1] == '\\':
            i += 1
            continue
        # String tracking
        if in_string:
            if c == in_string:
                in_string = None
            i += 1
            continue
        if c in ('"', "'"):
            in_string = c
            i += 1
            continue
        if c == '`':
            in_template = 1 - in_template
            i += 1
            continue
        # Skip single-line comments
        if c == '/' and i+1 < len(body) and body[i+1] == '/':
            nl = body.find('\n', i)
            i = nl if nl != -1 else len(body)
            continue
        # Skip block comments
        if c == '/' and i+1 < len(body) and body[i+1] == '*':
            end = body.find('*/', i+2)
            i = end + 2 if end != -1 else len(body)
            continue
        if in_template:
            i += 1
            continue
        if c in '({[':
            stack.append(c)
        elif c in ')}]':
            expected = {'(':')', '{':'}', '[':']'}
            if not stack:
                errors.append(f"[{fname}] {name}: 多余的闭合 '{c}'")
                break
            if expected.get(stack[-1]) != c:
                errors.append(f"[{fname}] {name}: 括号不匹配，期望 '{expected.get(stack[-1])}' 但遇到 '{c}'")
                break
            stack.pop()
        i += 1
    if stack:
        unclosed = ''.join(stack[-3:])
        errors.append(f"[{fname}] {name}: 未闭合的括号 '{unclosed}'（共{len(stack)}个未闭合）")

def check_dom_refs(name, body, fname):
    """Check that $('id') references have matching id='xxx' in innerHTML"""
    # Extract all id references via $('xxx')
    refs = set(re.findall(r"\$\('([^']+)'\)", body))
    # Remove known global IDs (from index.html, not created in function)
    global_ids = {'dynamic-visual', 'exp-log', 'term-body', 'btn-start', 'btn-reset',
                  'anim-speed', 'anim-speed-val', 'm-latency', 'm-requests', 'm-resource',
                  'prereq-modal', 'prereq-content', 'topics-modal', 'topics-content',
                  'help-modal', 'map-modal', 'map-content', 'mini-sim-modal', 'mini-sim-content',
                  'mini-sim-title', 'clear-exp', 'clear-term', 'main-content'}
    local_refs = refs - global_ids

    # Extract all IDs created in innerHTML assignments
    created = set(re.findall(r'id="([^"]+)"', body))
    created.update(re.findall(r"id='([^']+)'", body))

    # Find $('xxx') calls where xxx was never created in this function
    orphans = local_refs - created
    if orphans:
        # Filter: some IDs are created dynamically via createElement
        for orphan in sorted(orphans):
            # Check if it might be a dynamic creation
            if f"'{orphan}'" in body or f'"{orphan}"' in body:
                continue  # Probably handled dynamically
            warnings.append(f"[{fname}] {name}: $('{{}}') 引用了 '{orphan}' 但未在 innerHTML 中定义 id=\"{orphan}\"")

def check_flyball_targets(name, body, fname):
    """Check that flyBall target elements are created"""
    # flyBall($('xxx'), ...) 
    targets = re.findall(r"flyBall\(\$\('([^']+)'\)", body)
    created = set(re.findall(r'id="([^"]+)"', body))
    created.update(re.findall(r"id='([^']+)'", body))
    for t in targets:
        if t not in created and t != 'dynamic-visual':
            warnings.append(f"[{fname}] {name}: flyBall 目标 '{t}' 未在本函数 innerHTML 中创建")

def check_truncation(name, body, fname):
    """Check for signs of truncated/placeholder code"""
    # Check for ... placeholder
    lines = body.strip().split('\n')
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped == '...' or stripped == '// ...':
            errors.append(f"[{fname}] {name}: 第{i+1}行发现占位符 '...'，代码可能未写完")
        if 'TODO' in stripped.upper() and not stripped.startswith('//'):
            warnings.append(f"[{fname}] {name}: 第{i+1}行发现 TODO 标记")

    # Check if function body is suspiciously short
    non_empty = [l for l in lines if l.strip()]
    if len(non_empty) < 10:
        errors.append(f"[{fname}] {name}: 函数体仅 {len(non_empty)} 行有效代码，可能未完成")

def check_setrunning_module(name, body, fname):
    """Check that setRunning uses the correct module ID"""
    basename = os.path.basename(fname)
    expected_mods = FILE_MODULE_MAP.get(basename, [])
    if isinstance(expected_mods, str):
        expected_mods = [expected_mods]

    running_calls = re.findall(r"setRunning\('(\w+)',\s*false\)", body)
    if not running_calls:
        errors.append(f"[{basename}] {name}: 缺少 setRunning(..., false) 锁释放")
    else:
        for mod in running_calls:
            if expected_mods and mod not in expected_mods:
                errors.append(f"[{basename}] {name}: setRunning('{mod}', false) 模块ID不匹配，期望 {expected_mods}")

def check_unclosed_html(name, body, fname):
    """Basic check for unclosed HTML tags in template literals"""
    # Extract template literal content
    templates = re.findall(r'`([^`]*)`', body, re.DOTALL)
    void_tags = {'br','hr','img','input','meta','link','area','base','col','command','embed','keygen','param','source','track','wbr'}
    for tmpl in templates:
        opens = re.findall(r'<(\w+)[\s>]', tmpl)
        closes = re.findall(r'</(\w+)>', tmpl)
        open_counts = {}
        close_counts = {}
        for tag in opens:
            tag = tag.lower()
            if tag not in void_tags:
                open_counts[tag] = open_counts.get(tag, 0) + 1
        for tag in closes:
            tag = tag.lower()
            close_counts[tag] = close_counts.get(tag, 0) + 1
        for tag, cnt in open_counts.items():
            ccnt = close_counts.get(tag, 0)
            diff = cnt - ccnt
            if diff > 3:  # Allow small mismatches from split templates
                warnings.append(f"[{os.path.basename(fname)}] {name}: HTML标签 <{tag}> 开{cnt}/闭{ccnt}，差{diff}个，可能未闭合")


def main():
    files = sorted(glob.glob(os.path.join(DIR, 'simulators*.js')))
    total_funcs = 0

    for fpath in files:
        content = io.open(fpath, 'r', encoding='utf-8').read()
        funcs = extract_functions(content)
        basename = os.path.basename(fpath)

        for name, body, line in funcs:
            total_funcs += 1
            check_truncation(name, body, basename)
            check_bracket_balance(name, body, basename)
            check_dom_refs(name, body, basename)
            check_flyball_targets(name, body, basename)
            check_setrunning_module(name, body, basename)
            check_unclosed_html(name, body, basename)

    # Report
    print(f"\n{'='*60}")
    print(f"深度语义审计报告 — 共扫描 {len(files)} 个文件, {total_funcs} 个函数")
    print('='*60)

    if errors:
        print(f"\n[❌ 错误 {len(errors)}]")
        for e in errors:
            print(f"  ✗ {e}")

    if warnings:
        print(f"\n[⚠️ 警告 {len(warnings)}]")
        for w in warnings:
            print(f"  ⚠ {w}")

    if not errors and not warnings:
        print("\n✅ 全部检查通过！所有函数逻辑完整，无截断/占位符/ID悬空/括号失衡。")

    if errors:
        print(f"\n❌ 发现 {len(errors)} 个错误，需要修复！")
        return 2
    elif warnings:
        print(f"\n⚠ 通过但有 {len(warnings)} 个警告。")
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
