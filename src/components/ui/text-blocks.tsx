import type { TextBlock } from '@/lib/content/schemas';
import { cn } from '@/lib/utils/cn';

type TextBlocksProps = {
  blocks: TextBlock[];
  /** Element used for "heading" blocks, chosen to fit the page outline. */
  headingAs?: 'h3' | 'h4';
  className?: string;
};

/**
 * Renders approved long text. Content is plain text in neutral blocks and is
 * always output as text, never as HTML.
 */
export function TextBlocks({ blocks, headingAs: Heading = 'h3', className }: TextBlocksProps) {
  return (
    <div className={cn('prose measure text-primary', className)}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <Heading key={index} className="type-h4">
              {block.text}
            </Heading>
          );
        }
        if (block.type === 'list') {
          const List = block.ordered ? 'ol' : 'ul';
          return (
            <List key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </List>
          );
        }
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}
