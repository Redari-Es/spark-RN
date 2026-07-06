import { Ritual, RitualType } from '../types';

export function parseRitualMarkdown(markdown: string): Ritual[] {
  const rituals: Ritual[] = [];
  const sections = markdown.split(/^---\s*$/m);

  let currentCategory = '';
  let currentType: RitualType = 'knowledge';

  // 从文件内容推断类型
  if (markdown.includes('# 知识类')) currentType = 'knowledge';
  else if (markdown.includes('# 创造类')) currentType = 'creation';
  else if (markdown.includes('# 记录类')) currentType = 'record';
  else if (markdown.includes('# 思考类')) currentType = 'thinking';

  for (const section of sections) {
    const trimmed = section.trim();
    if (!trimmed) continue;

    // 解析分类标题 (## 分类名)
    const categoryMatch = trimmed.match(/^##\s+(.+)$/m);
    if (categoryMatch && !trimmed.match(/^###\s+/m)) {
      currentCategory = categoryMatch[1].trim();
      continue;
    }

    // 解析仪式 (### 标题)
    const ritualMatch = trimmed.match(/^###\s+(.+)$/m);
    if (ritualMatch) {
      const title = ritualMatch[1].trim();
      const meta: Record<string, string> = {};

      // 解析元数据 (- key: value)
      const metaMatches = trimmed.matchAll(/^-\s+(\w+):\s*(.+)$/gm);
      for (const match of metaMatches) {
        meta[match[1]] = match[2].trim();
      }

      // 解析内容（元数据之后的所有文本）
      const lines = trimmed.split('\n');
      let contentStart = false;
      const contentLines: string[] = [];

      for (const line of lines) {
        if (line.startsWith('### ')) {
          contentStart = true;
          continue;
        }
        if (contentStart && line.startsWith('- ') && line.includes(':')) {
          // 跳过元数据行
          continue;
        }
        if (contentStart) {
          contentLines.push(line);
        }
      }

      const content = contentLines.join('\n').trim();

      const ritual: Ritual = {
        id: `${currentType}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        type: currentType,
        title,
        content,
        hint: meta.hint,
        duration: parseInt(meta.duration, 10) || 60,
        category: meta.category || currentCategory,
        source: meta.source,
      };

      rituals.push(ritual);
    }
  }

  return rituals;
}
