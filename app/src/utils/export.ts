import { Fragment } from '../types';

export function exportToMarkdown(fragments: Fragment[]): string {
  const date = new Date().toISOString().split('T')[0];
  let markdown = `# 我的SPARK知识库\n\n`;
  markdown += `导出时间：${date}\n\n`;
  markdown += `共 ${fragments.length} 个碎片\n\n`;
  markdown += `---\n\n`;

  fragments.forEach((f, index) => {
    markdown += `## ${index + 1}. ${f.title}\n\n`;
    markdown += `- 类型：${f.type}\n`;
    markdown += `- 时间：${new Date(f.createdAt).toLocaleString('zh-CN')}\n`;
    markdown += `- 场景：${f.scene || '碎片时间'}\n\n`;
    markdown += `${f.content}\n\n`;
    if (f.userInput) {
      markdown += `> ${f.userInput}\n\n`;
    }
    markdown += `---\n\n`;
  });

  return markdown;
}

export function exportToJSON(fragments: Fragment[]): string {
  return JSON.stringify(fragments, null, 2);
}
