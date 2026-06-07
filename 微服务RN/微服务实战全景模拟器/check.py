# -*- coding: utf-8 -*-
"""
模拟器质量自动检查脚本

用法：python check.py <项目目录>
例：  python check.py "h:/后端/后端工程知识全景物理模拟器"

退出码：0=全部通过，1=有警告，2=有错误
"""

import os, sys, re, io, json
from collections import defaultdict


class Checker:
    def __init__(self, project_dir):
        self.dir = project_dir
        self.errors = []
        self.warnings = []
        self.info = []
        self.files = {}
        self._load_files()

    def _load_files(self):
        for f in ['data.js', 'minisim.js', 'knowledgemap.js',
                  'utils.js', 'app.js', 'index.html', 'style.css']:
            p = os.path.join(self.dir, f)
            if os.path.exists(p):
                with io.open(p, 'r', encoding='utf-8') as fp:
                    self.files[f] = fp.read()
            else:
                self.errors.append(f"文件缺失: {f}")
        # simulators.js 为可选：项目可能用分模块文件 simulators-*.js 代替单一文件
        sj = os.path.join(self.dir, 'simulators.js')
        if os.path.exists(sj):
            with io.open(sj, 'r', encoding='utf-8') as fp:
                self.files['simulators.js'] = fp.read()
        import glob
        sim_combined = self.files.get('simulators.js', '')
        sim_module_files = sorted(glob.glob(os.path.join(self.dir, 'simulators-*.js')))
        for extra in sim_module_files:
            fname = os.path.basename(extra)
            with io.open(extra, 'r', encoding='utf-8') as fp:
                content = fp.read()
                self.files[fname] = content
                sim_combined += '\n' + content
        self.files['_all_simulators'] = sim_combined
        # 若无单一 simulators.js 但存在分模块文件，则用聚合内容作为 simulators.js 替身，
        # 让依赖 simulators.js 的检查项（如 check1 对应关系、check8 必需文件）在分模块布局下也能正常工作。
        if 'simulators.js' not in self.files and sim_module_files:
            self.files['simulators.js'] = sim_combined

    def _err(self, msg):
        self.errors.append(msg)

    def _warn(self, msg):
        self.warnings.append(msg)

    def _info(self, msg):
        self.info.append(msg)

    # 检查 1: data.js 与 simulators.js 函数对应
    def check_data_simulator_match(self):
        print("\n[1/9] 检查 data.js ↔ simulators.js 对应关系...")
        if 'data.js' not in self.files or 'simulators.js' not in self.files:
            return
        # 提取所有 simulate 字段
        simulates = set(re.findall(r'simulate:\s*[\'"](\w+)[\'"]', self.files['data.js']))
        # 提取所有 Simulators.xxx 定义
        defined = set(re.findall(r'(?:Simulators|S)\.(\w+)\s*=\s*function', self.files.get('_all_simulators', '')))
        
        missing = simulates - defined
        unused = defined - simulates
        
        if missing:
            self._err(f"data.js 中引用了 {len(missing)} 个未实现的模拟函数: {sorted(missing)}")
        if unused:
            self._warn(f"simulators.js 中有 {len(unused)} 个未使用的函数: {sorted(unused)}")
        
        self._info(f"  data.js 引用 {len(simulates)} 个模拟函数")
        self._info(f"  simulators*.js 合计实现 {len(defined)} 个函数")

    # 检查 2: 重复定义
    def check_duplicates(self):
        print("[2/9] 检查重复函数定义...")
        all_sim_files = ['simulators.js'] + sorted([f for f in self.files if f.startswith('simulators-')])
        for fname in all_sim_files + ['minisim.js']:
            if fname not in self.files:
                continue
            obj_pattern = r'(?:Simulators|S)' if fname.startswith('simulators') else 'MiniSimulators'
            funcs = re.findall(rf'{obj_pattern}\.(\w+)\s*=\s*function', self.files[fname])
            counts = defaultdict(int)
            for f in funcs:
                counts[f] += 1
            dups = {k: v for k, v in counts.items() if v > 1}
            if dups:
                self._err(f"{fname} 中有重复定义的函数: {dups}")

    # 检查 3: minisim 与前置知识对应
    def check_minisim_match(self):
        print("[3/9] 检查 minisim.js 与前置知识对应...")
        if 'data.js' not in self.files or 'minisim.js' not in self.files:
            return
        # 提取 sim 字段
        sims = set(re.findall(r'sim:\s*[\'"](\w+)[\'"]', self.files['data.js']))
        # function 定义
        defined = set(re.findall(r'MiniSimulators\.(\w+)\s*=\s*function', self.files['minisim.js']))
        # 别名定义（如 MiniSimulators.handshake = MiniSimulators.tcp）
        aliases = set(re.findall(r'MiniSimulators\.(\w+)\s*=\s*MiniSimulators\.', self.files['minisim.js']))
        all_defined = defined | aliases
        # 排除内部辅助函数
        public = {f for f in all_defined if not f.startswith('_')}
        
        missing = sims - public
        
        if missing:
            self._err(f"data.js 中引用了 {len(missing)} 个未实现的小模拟器: {sorted(missing)}")
        self._info(f"  前置知识引用 {len(sims)} 个小模拟器")
        self._info(f"  minisim.js 实现 {len(public)} 个公开函数（{len(defined)} 个定义 + {len(aliases)} 个别名）")

    # 检查 4: 知识图谱关键词词典覆盖
    def check_glossary(self):
        print("[4/9] 检查知识图谱关键词词典覆盖...")
        if 'knowledgemap.js' not in self.files:
            return
        content = self.files['knowledgemap.js']
        # 提取所有 tech/arch-node/seq-tag 标签内容
        terms = set()
        for pattern in [r'class="tech"[^>]*>([^<]+)<',
                        r'class="arch-node"[^>]*>([^<]+)<',
                        r'class="seq-tag"[^>]*>([^<]+)<']:
            for m in re.findall(pattern, content):
                t = m.strip()
                if t:
                    terms.add(t)
        # 提取所有词条
        glossary = set()
        for m in re.findall(r"glossary\['([^']+)'\]\s*=", content):
            glossary.add(m)
        for m in re.findall(r"'([^']+)':\s*\{\s*name:", content):
            glossary.add(m)
        for m in re.findall(r'"([^"]+)":\s*\{\s*name:', content):
            glossary.add(m)
        
        missing = terms - glossary
        if missing:
            self._err(f"知识图谱中有 {len(missing)} 个关键词未在词典中: {sorted(list(missing))[:10]}{'...' if len(missing) > 10 else ''}")
        self._info(f"  关键词总数 {len(terms)}, 词典条目 {len(glossary)}")

    # 检查 5: 代码规范 - 裸 setTimeout
    def check_naked_settimeout(self):
        print("[5/9] 检查是否使用裸 setTimeout（应该用 State.setTimeout）...")
        all_sim_files = ['simulators.js'] + sorted([f for f in self.files if f.startswith('simulators-')])
        for fname in all_sim_files + ['minisim.js']:
            if fname not in self.files:
                continue
            content = self.files[fname]
            # 找出独立的 setTimeout 调用（不是 State.setTimeout）
            naked = []
            for m in re.finditer(r'(?<!State\.)setTimeout\s*\(', content):
                pos = m.start()
                # 排除 State.setTimeout 中的 setTimeout（那是定义本身）
                line_start = content.rfind('\n', 0, pos) + 1
                line_end = content.find('\n', pos)
                line = content[line_start:line_end]
                # 排除注释
                if '//' in line[:pos - line_start]:
                    continue
                # 排除 minisim 内部辅助函数中的 setTimeout（小模拟器的简化用法）
                if fname == 'minisim.js':
                    continue  # minisim 允许使用裸 setTimeout 简化
                line_no = content[:pos].count('\n') + 1
                naked.append((line_no, line.strip()[:80]))
            if naked:
                self._warn(f"{fname} 中有 {len(naked)} 处裸 setTimeout（建议用 State.setTimeout）")
                for ln, l in naked[:5]:
                    self._info(f"    行{ln}: {l}")

    # 检查 6: 模拟函数完整性
    def check_simulator_quality(self):
        print("[6/9] 检查模拟函数质量...")
        if '_all_simulators' not in self.files:
            return
        content = self.files['_all_simulators']
        # 提取每个函数体
        # 简化分析：用正则切分
        funcs = re.findall(
            r'(?:Simulators|S)\.(\w+)\s*=\s*function[^{]*\{(.*?)\n\s*\};', 
            content, re.DOTALL
        )
        no_running = []
        no_animation = []
        no_explain = []
        # 视觉变化的关键标记
        anim_markers = [
            'flyBall(', 'innerHTML', 'classList.add', '.style.',
            'createPacket(', 'highlightOSILayer(', 'updateLBServers(',
            'fireHttpsStep(', 'appendChild', 'textContent ='
        ]
        for name, body in funcs:
            # 检查是否调用 setRunning(xxx, false)
            if 'setRunning(' not in body or ', false)' not in body:
                no_running.append(name)
            # 检查是否有动画标记
            has_anim = any(m in body for m in anim_markers)
            if not has_anim:
                no_animation.append(name)
            # 检查是否有 explain
            explains = body.count('explain(')
            if explains < 2:
                no_explain.append((name, explains))
        
        if no_running:
            self._err(f"{len(no_running)} 个函数缺少 State.setRunning(xxx, false): {no_running[:10]}{'...' if len(no_running)>10 else ''}")
        if no_animation:
            self._err(f"{len(no_animation)} 个函数没有动画/视觉变化（违反质量规范）: {no_animation[:10]}{'...' if len(no_animation)>10 else ''}")
        if no_explain:
            slim = [n for n, c in no_explain if c < 2]
            if slim:
                self._warn(f"{len(slim)} 个函数说明文字过少（< 2 条）: {slim[:10]}{'...' if len(slim)>10 else ''}")

    # 检查 7: index.html 模块标签与 data.js 对应
    def check_html_tabs(self):
        print("[7/9] 检查 index.html 模块标签...")
        if 'index.html' not in self.files or 'data.js' not in self.files:
            return
        html_mods = set(re.findall(r'data-mod="(\w+)"', self.files['index.html']))
        # 只提取 KNOWLEDGE_DATA 范围内的模块（避免把 PREREQUISITE_DATA 算进来）
        data_content = self.files['data.js']
        # 找到 KNOWLEDGE_DATA 块
        m = re.search(r'KNOWLEDGE_DATA\s*=\s*\{(.+?)\n\};', data_content, re.DOTALL)
        if m:
            knowledge_block = m.group(1)
            mod_pattern = re.findall(r'^\s{4}(\w+):\s*\{\s*\n\s*title:', knowledge_block, re.MULTILINE)
            data_mods = set(mod_pattern)
        else:
            data_mods = set()
        
        if html_mods and data_mods:
            html_only = html_mods - data_mods
            data_only = data_mods - html_mods
            if html_only:
                self._warn(f"index.html 中的模块标签 {sorted(html_only)} 在 data.js 中未定义")
            if data_only:
                self._warn(f"data.js 中的模块 {sorted(data_only)} 没有 HTML 标签")
        self._info(f"  HTML 标签 {len(html_mods)} 个, data.js KNOWLEDGE 模块 {len(data_mods)} 个")

    # 检查 8: 必须文件存在
    def check_required_files(self):
        print("[8/9] 检查必需文件...")
        required = ['index.html', 'style.css', 'utils.js', 'app.js',
                   'data.js', 'simulators.js', 'minisim.js', 'knowledgemap.js']
        for f in required:
            if f not in self.files:
                self._err(f"必需文件缺失: {f}")

    # 检查 9: 前置知识 prereq / prereqSims 字段完整性
    def check_prereq(self):
        print("[9/9] 检查前置知识 prereq / prereqSims 字段...")
        if 'data.js' not in self.files or 'minisim.js' not in self.files:
            return
        data_content = self.files['data.js']
        m = re.search(r'KNOWLEDGE_DATA\s*=\s*\{(.+?)\n\};', data_content, re.DOTALL)
        if not m:
            self._warn("未能定位 KNOWLEDGE_DATA 块，跳过前置知识字段检查")
            return
        block = m.group(1)
        # 知识点总数 = simulate 字段数（simulate 仅出现在 KNOWLEDGE_DATA 内）
        topic_count = len(re.findall(r'simulate:\s*[\'"]\w+[\'"]', block))
        prereq_count = len(re.findall(r'\bprereq:\s*[\'"]', block))
        prereqsims_count = len(re.findall(r'\bprereqSims:\s*\[', block))

        if prereq_count < topic_count:
            self._err(f"有 {topic_count - prereq_count} 个知识点缺少 prereq 字段"
                      f"（共 {topic_count} 个知识点，仅 {prereq_count} 个有 prereq）")
        if prereqsims_count < topic_count:
            self._err(f"有 {topic_count - prereqsims_count} 个知识点缺少 prereqSims 字段"
                      f"（共 {topic_count} 个知识点，仅 {prereqsims_count} 个有 prereqSims）")

        # 收集 prereqSims 引用的所有概念 key
        referenced = set()
        for arr in re.findall(r'prereqSims:\s*\[([^\]]*)\]', block):
            for key in re.findall(r'[\'"](\w+)[\'"]', arr):
                referenced.add(key)
        # minisim.js 公开函数（含别名，排除下划线内部辅助）
        defined = set(re.findall(r'MiniSimulators\.(\w+)\s*=\s*function', self.files['minisim.js']))
        aliases = set(re.findall(r'MiniSimulators\.(\w+)\s*=\s*MiniSimulators\.', self.files['minisim.js']))
        public = {f for f in (defined | aliases) if not f.startswith('_')}
        bad = referenced - public
        if bad:
            self._err(f"prereqSims 引用了 {len(bad)} 个未实现的小模拟器: {sorted(bad)}")

        self._info(f"  前置知识字段：{topic_count} 个知识点，prereq {prereq_count} 个、prereqSims {prereqsims_count} 个")
        self._info(f"  prereqSims 共引用 {len(referenced)} 个概念小模拟（均存在于 minisim.js）")

    def run(self):
        print(f"\n{'='*60}")
        print(f"检查项目: {self.dir}")
        print('='*60)
        
        self.check_required_files()
        self.check_data_simulator_match()
        self.check_duplicates()
        self.check_minisim_match()
        self.check_glossary()
        self.check_naked_settimeout()
        self.check_simulator_quality()
        self.check_html_tabs()
        self.check_prereq()
        
        # 输出报告
        print('\n' + '='*60)
        print("检查报告")
        print('='*60)
        
        if self.info:
            print("\n[信息]")
            for m in self.info:
                print(f"  · {m}")
        
        if self.warnings:
            print(f"\n[警告 {len(self.warnings)}]")
            for m in self.warnings:
                print(f"  ⚠ {m}")
        
        if self.errors:
            print(f"\n[错误 {len(self.errors)}]")
            for m in self.errors:
                print(f"  ✗ {m}")
            print("\n❌ 检查未通过！请修复以上错误。")
            return 2
        elif self.warnings:
            print(f"\n⚠ 检查通过但有 {len(self.warnings)} 个警告。")
            return 1
        else:
            print("\n✅ 全部检查通过！")
            return 0


def main():
    if len(sys.argv) < 2:
        # 默认检查当前目录
        target = os.path.dirname(os.path.abspath(__file__))
    else:
        target = sys.argv[1]
    
    if not os.path.isdir(target):
        print(f"错误：目录不存在 {target}")
        sys.exit(2)
    
    checker = Checker(target)
    sys.exit(checker.run())


if __name__ == '__main__':
    main()

