import { Ritual, RitualType } from '../types';

interface ParsedRitual {
  title: string;
  meta: Record<string, string>;
  content: string;
}

export function parseRitualMarkdown(markdown: string): Ritual[] {
  const rituals: Ritual[] = [];
  const sections = markdown.split(/^---\s*$/m);

  let currentCategory = '';
  let currentType: RitualType = 'knowledge';

  // 从文件名推断类型
  if (markdown.includes('# 知识类')) currentType = 'knowledge';
  if (markdown.includes('# 创造类')) currentType = 'creation';
  if (markdown.includes('# 记录类')) currentType = 'record';
  if (markdown.includes('# 思考类')) currentType = 'thinking';

  for (const section of sections) {
    const trimmed = section.trim();
    if (!trimmed) continue;

    // 解析分类标题
    const categoryMatch = trimmed.match(/^##\s+(.+)$/m);
    if (categoryMatch) {
      currentCategory = categoryMatch[1].trim();
      continue;
    }

    // 解析仪式
    const ritualMatch = trimmed.match(/^###\s+(.+)$/m);
    if (ritualMatch) {
      const title = ritualMatch[1].trim();
      const meta: Record<string, string> = {};

      // 解析元数据
      const metaMatches = trimmed.matchAll(/^-\s+(\w+):\s*(.+)$/gm);
      for (const match of metaMatches) {
        meta[match[1]] = match[2].trim();
      }

      // 解析内容（### 标题后的内容）
      const contentMatch = trimmed.match(/^###\s+.+\n+([\s\S]*?)$/m);
      const content = contentMatch ? contentMatch[1].trim() : '';

      const ritual: Ritual = {
        id: `${currentType}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: currentType,
        title,
        content,
        hint: meta.hint,
        duration: parseInt(meta.duration) || 60,
        category: meta.category || currentCategory,
        source: meta.source,
      };

      rituals.push(ritual);
    }
  }

  return rituals;
}

// 加载所有内置仪式
export function loadAllRituals(): Ritual[] {
  // 实际实现中从文件系统读取
  // 这里返回空数组，实际由构建时注入
  return [];
}
