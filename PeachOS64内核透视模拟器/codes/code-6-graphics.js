/**
 * 模块六 · 图形子系统（framebuffer）—— 参考源码片段（64 位亮点）
 *
 * 真实源码摘自 PeachOS 64-Bit：
 *   src/graphics/graphics.c  —— graphics_setup / graphics_draw_pixel / graphics_paste_pixels_to_framebuffer
 *   src/graphics/font.c      —— font_load / font_load_from_image / font_draw / font_draw_from_index
 *   src/graphics/terminal.c  —— terminal_create / terminal_write
 *
 * 64 位用「像素 framebuffer」取代 32 位 0xB8000 文本显存：每像素含 RGB 分量，
 * 按 (y * pixels_per_scanline + x) 寻址；字体是位图，逐 bit 画点。
 *
 * srcLines 为片段在真实文件中的物理行号区间（文件头约 27 行 GPL 注释）。
 * codeHL(n) 的 n 是下面 code 字符串的「面板相对行号」(第 1 行=1)。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.graphics = window.CODE_DATA.graphics || {};

/* M6-01 UEFI framebuffer 原理 —— 概念课，无源码，示意伪代码 */
window.CODE_DATA.graphics["framebuffer-intro"] = {
    srcFile: null,
    srcLines: null,
    code: `/* ===== 示意：UEFI 线性 framebuffer 像素输出（非真实源码）===== */
struct framebuffer_pixel {
    uint8_t blue;
    uint8_t green;
    uint8_t red;
    uint8_t reserved;       // 每像素 4 字节(BGRA)
};

// framebuffer 是一大块像素内存(UEFI 传入基址与分辨率)
struct framebuffer_pixel* framebuffer;   // 线性显存
size_t pixels_per_scanline;              // 每行像素数(可能 > 可见宽度)

// 写某像素 = 往 framebuffer[(y * pixels_per_scanline) + x] 赋值
void put_pixel(uint32_t x, uint32_t y, struct framebuffer_pixel color)
{
    framebuffer[(y * pixels_per_scanline) + x] = color;   // 替代 32 位 0xB8000 文本
}`
};

/* M6-02 初始化图形系统 graphics_setup —— src/graphics/graphics.c（物理行 615-674） */
window.CODE_DATA.graphics["graphics-setup"] = {
    srcFile: "src/graphics/graphics.c",
    srcLines: [615, 674],
    code: `// 图形子系统启动：保存真实 framebuffer 参数 + 分配后备缓冲 + 映射显存
void graphics_setup(struct graphics_info* main_graphics_info)
{
    if (loaded_graphics_info)
        panic("The graphic system was already loaded\\n");

    // 记录真实显存基址与分辨率
    real_framebuffer = main_graphics_info->framebuffer;
    real_framebuffer_width = main_graphics_info->horizontal_resolution;
    real_framebuffer_height = main_graphics_info->vertical_resolution;
    real_framebuffer_pixels_per_scanline = main_graphics_info->pixels_per_scanline;
    size_t framebuffer_size = real_framebuffer_width * real_framebuffer_pixels_per_scanline * sizeof(struct framebuffer_pixel);
    real_framebuffer_end = (void*)((uintptr_t) real_framebuffer + framebuffer_size);

    // 分配后备 framebuffer + 本地像素缓冲 + 子节点向量
    void* new_framebuffer_memory = kzalloc(framebuffer_size);
    main_graphics_info->framebuffer = new_framebuffer_memory;
    main_graphics_info->children = vector_new(sizeof(struct graphics_info*), 4, 0);
    main_graphics_info->pixels = kzalloc(framebuffer_size);
    main_graphics_info->width = main_graphics_info->horizontal_resolution;
    main_graphics_info->height = main_graphics_info->vertical_resolution;

    // 把后备缓冲映射到真实显存物理地址
    paging_map_to(kernel_desc(), new_framebuffer_memory, real_framebuffer,
                  real_framebuffer_end, PAGING_IS_WRITEABLE | PAGING_IS_PRESENT);

    loaded_graphics_info = main_graphics_info;
    // 清屏：逐像素写黑
    for (uint32_t y = 0; y < main_graphics_info->vertical_resolution; y++)
        for (uint32_t x = 0; x < main_graphics_info->horizontal_resolution; x++)
        {
            struct framebuffer_pixel pixel = {0, 0, 0, 0};
            graphics_draw_pixel(main_graphics_info, x, y, pixel);
        }

    graphics_info_vector = vector_new(sizeof(struct graphics_info*), 4, 0);
    vector_push(graphics_info_vector, &main_graphics_info);
    graphics_image_formats_init();   // 加载图像格式
    graphics_redraw_all();           // 把后备缓冲刷到真实屏幕
}`
};

/* M6-03 绘制像素 graphics_draw_pixel —— src/graphics/graphics.c（物理行 145-165） */
window.CODE_DATA.graphics["draw-pixel"] = {
    srcFile: "src/graphics/graphics.c",
    srcLines: [145, 165],
    code: `// 最小绘制单元：边界检查后写入本地 pixels 缓冲
void graphics_draw_pixel(struct graphics_info* graphics_info, uint32_t x, uint32_t y, struct framebuffer_pixel pixel)
{
    struct framebuffer_pixel black_pixel = {0};
    // 若设置了 ignore_color 且该像素正好等于它，则跳过不画
    if (memcmp(&graphics_info->ignore_color, &black_pixel, sizeof(graphics_info->ignore_color)) != 0)
    {
        if (memcmp(&graphics_info->ignore_color, &pixel, sizeof(graphics_info->ignore_color)) == 0)
        {
            return;   // 命中 ignore 色 → 不绘制
        }
    }

    // 边界检查后落到 pixels[y * width + x]
    if (x < graphics_info->width && y < graphics_info->height)
    {
        graphics_info->pixels[y * graphics_info->width + x] = pixel;   // 写本地缓冲
    }
}`
};

/* M6-04 合成到屏幕 framebuffer —— src/graphics/graphics.c（物理行 62-144，节选） */
window.CODE_DATA.graphics["paste-framebuffer"] = {
    srcFile: "src/graphics/graphics.c",
    srcLines: [62, 144],
    code: `// 把某图层局部像素按透明键裁剪后逐行拷到真实屏幕 framebuffer
void graphics_paste_pixels_to_framebuffer(struct graphics_info* src_info,
    uint32_t src_x, uint32_t src_y, uint32_t width, uint32_t height,
    uint32_t dst_abs_x, uint32_t dst_abs_y)
{
    if (!src_info) return;

    // 1) 源矩形裁剪到源图层范围
    uint32_t src_x_end = src_x + width;
    uint32_t src_y_end = src_y + height;
    if (src_x_end > src_info->width)  src_x_end = src_info->width;
    if (src_y_end > src_info->height) src_y_end = src_info->height;
    uint32_t final_w = src_x_end - src_x;
    uint32_t final_h = src_y_end - src_y;
    if (final_w == 0 || final_h == 0) return;

    // 2) 目标矩形裁剪到屏幕范围
    struct graphics_info* screen = graphics_screen_info();
    uint32_t dst_x_end = dst_abs_x + final_w;
    uint32_t dst_y_end = dst_abs_y + final_h;
    if (dst_x_end > screen->horizontal_resolution) dst_x_end = screen->horizontal_resolution;
    if (dst_y_end > screen->vertical_resolution)   dst_y_end = screen->vertical_resolution;
    uint32_t clipped_w = dst_x_end - dst_abs_x;
    uint32_t clipped_h = dst_y_end - dst_abs_y;
    if (clipped_w == 0 || clipped_h == 0) return;

    // 3) 逐行逐像素拷贝(命中透明键则跳过)
    for (uint32_t ly = 0; ly < clipped_h; ly++)
    {
        for (uint32_t lx = 0; lx < clipped_w; lx++)
        {
            struct framebuffer_pixel p = src_info->pixels[(src_y + ly) * src_info->width + (src_x + lx)];
            struct framebuffer_pixel no_key = {0};
            if (memcmp(&src_info->transparency_key, &no_key, sizeof(no_key)) != 0)
            {
                if (memcmp(&p, &src_info->transparency_key, sizeof(p)) == 0)
                    continue;   // 透明像素，不写屏
            }
            // 写真实屏幕：按 (y * pixels_per_scanline + x) 寻址
            screen->framebuffer[(dst_abs_y + ly) * screen->pixels_per_scanline + (dst_abs_x + lx)] = p;
        }
    }
}`
};

/* M6-05 位图字体加载 font_load —— src/graphics/font.c（物理行 52-180，节选） */
window.CODE_DATA.graphics["font-load"] = {
    srcFile: "src/graphics/font.c",
    srcLines: [52, 180],
    code: `// 从 BMP 字体图按字符网格逐像素提取，非黑像素置位生成位图
struct font* font_load_from_image(const char* filename, size_t pixel_width, size_t pixel_height, size_t y_offset_per_character)
{
    struct image* img_font = graphics_image_load(filename);
    if (!img_font) return NULL;

    // 按每字符宽高把字体图切成字符网格
    size_t characters_per_row = img_font->width / pixel_width;
    size_t total_rows = img_font->height / pixel_height;
    size_t total_characters = total_rows * characters_per_row;
    if (total_characters > 255) total_characters = 255;   // 最多 255 字符

    // 为整个字符集分配位图缓冲(每字符 width*height 个 bit)
    size_t bits = total_characters * pixel_width * pixel_height;
    uint8_t* character_data = kzalloc((bits + 7) / 8);
    if (!character_data) return NULL;

    size_t bytes_per_char = (pixel_width * pixel_height + 7) / 8;
    for (int row = 0; row < total_rows; row++)
        for (int col = 0; col < characters_per_row; col++)
        {
            size_t character_index = (row * characters_per_row) + col;
            size_t starting_x = col * pixel_width;
            size_t starting_y = row * pixel_height;
            for (size_t x = 0; x < pixel_width; x++)
                for (size_t y = y_offset_per_character; y < pixel_height; y++)
                {
                    image_pixel_data pixel = graphics_image_get_pixel(img_font, starting_x + x, starting_y + y);
                    if (pixel.R != 0 || pixel.B != 0 || pixel.G != 0)
                    {
                        // 非黑像素 → 在该字符位图对应 bit 置 1
                        size_t bit_index = y * pixel_width + x;
                        size_t byte_index = character_index * bytes_per_char + (bit_index / 8);
                        character_data[byte_index] |= 1 << (bit_index % 8);
                    }
                }
        }
    return font_create(character_data, total_characters, pixel_width, pixel_height, FONT_IMAGE_DRAW_SUBTRACT_FROM_INDEX);
}`
};

/* M6-06 绘制字符 font_draw —— src/graphics/font.c（物理行 181-228） */
window.CODE_DATA.graphics["font-draw"] = {
    srcFile: "src/graphics/font.c",
    srcLines: [181, 228],
    code: `// 按字符位图逐 bit 检查，置位的 bit 调 graphics_draw_pixel 画点
int font_draw_from_index(struct graphics_info* graphics_info, struct font* font,
    int screen_x, int screen_y, int index_character, struct framebuffer_pixel font_color)
{
    int res = 0;
    if (!font) { res = -EINVARG; goto out; }
    if (index_character > font->character_count) { res = 0; goto out; }

    size_t bytes_per_char = (font->bits_width_per_character * font->bits_height_per_character + 7) / 8;
    size_t character_index = index_character * bytes_per_char;   // 该字符位图起点
    for (size_t x = 0; x < font->bits_width_per_character; x++)
    {
        for (size_t y = 0; y < font->bits_height_per_character; y++)
        {
            size_t bit_index = y * font->bits_width_per_character + x;
            size_t byte_index = character_index + (bit_index / 8);
            if ((font->character_data[byte_index] >> (bit_index % 8)) & 0x01)
            {
                // 该 bit 置位 → 在 (screen_x+x, screen_y+y) 画一个 font_color 像素
                graphics_draw_pixel(graphics_info, screen_x + x, screen_y + y, font_color);
            }
        }
    }
    // 把刚画的字符区域刷到真实屏幕
    graphics_redraw_graphics_to_screen(graphics_info, screen_x, screen_y,
        font->bits_width_per_character, font->bits_height_per_character);
out:
    return res;
}`
};

/* M6-07 图形终端 terminal_create —— src/graphics/terminal.c（物理行 56-107） */
window.CODE_DATA.graphics["terminal-create"] = {
    srcFile: "src/graphics/terminal.c",
    srcLines: [56, 107],
    code: `// 在 framebuffer 上划一块区域当文本终端
struct terminal* terminal_create(struct graphics_info* graphics_info, int starting_x, int starting_y,
    size_t width, size_t height, struct font* font, struct framebuffer_pixel font_color, int flags)
{
    int res = 0;
    if (font == NULL) return NULL;
    if (graphics_info == NULL) return NULL;
    // 起点必须落在图形分辨率范围内
    if (starting_x < 0 || starting_y < 0 ||
        starting_x >= graphics_info->horizontal_resolution ||
        starting_y >= graphics_info->vertical_resolution)
        return NULL;

    struct terminal* terminal = kzalloc(sizeof(struct terminal));
    if (!terminal) { res = -ENOMEM; goto out; }

    terminal->graphics_info = graphics_info;
    terminal->text.row = 0;            // 光标行
    terminal->text.col = 0;            // 光标列
    terminal->bounds.abs_x = starting_x;
    terminal->bounds.abs_y = starting_y;
    terminal->bounds.width = width;
    terminal->bounds.height = height;
    terminal->font = font;             // 记录字体
    terminal->font_color = font_color;
    terminal->flags = flags;

    terminal_background_save(terminal);     // 备份该区域背景
    vector_push(terminal_vector, &terminal); // 挂入终端向量
out:
    if (res < 0) { terminal_free(terminal); terminal = NULL; }
    return terminal;
}`
};

/* M6-08 终端写字符与换行 terminal_write —— src/graphics/terminal.c（物理行 41-44 + 345-370） */
window.CODE_DATA.graphics["terminal-write"] = {
    srcFile: "src/graphics/terminal.c",
    srcLines: [345, 370],
    code: `// 计算下一个字符的绝对像素坐标(光标列 × 字宽)
static size_t terminal_abs_x_for_next_character(struct terminal* terminal)
{
    return terminal->bounds.abs_x + (terminal->text.col * terminal->font->bits_width_per_character);
}

int terminal_write(struct terminal* terminal, int c)
{
    if (c == '\\n')                          // 换行：光标换行回首列
    {
        terminal_handle_newline(terminal);
        return 0;
    }
    if (c == 0x08 && terminal->flags & TERMINAL_FLAG_BACKSPACE_ALLOWED)
    {
        terminal_backspace(terminal);       // 退格
        return 0;
    }

    // 普通字符：把光标行列换算成绝对像素坐标
    size_t abs_x = terminal_abs_x_for_next_character(terminal);
    size_t abs_y = terminal_abs_y_for_next_character(terminal);
    font_draw(terminal->graphics_info, terminal->font, abs_x, abs_y, c, terminal->font_color);  // 画字符
    terminal_update_position_after_draw(terminal);   // 推进光标(到边界自动折行)
    return 0;
}`
};
