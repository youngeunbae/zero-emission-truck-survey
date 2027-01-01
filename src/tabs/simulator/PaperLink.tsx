import { simulatorContent } from '../../content/simulator.ts';

const { paper } = simulatorContent;

export function PaperLink({ name = paper.name }: { name?: string }) {
  return <a href={paper.url}>{name}</a>;
}
