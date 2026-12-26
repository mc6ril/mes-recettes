import { Fragment, type ReactNode } from 'react';

const TAGGED = /<(\w+)>(.*?)<\/\1>/g;

type PhraseProps = { text: string; tags: Record<string, (content: string) => ReactNode> };

const Phrase = ({ text, tags }: PhraseProps) => {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(TAGGED)) {
    const [whole, tag = '', content = ''] = match;
    parts.push(text.slice(end, match.index), tags[tag]?.(content) ?? whole);
    end = match.index + whole.length;
  }
  parts.push(text.slice(end));
  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>);
};

export default Phrase;
