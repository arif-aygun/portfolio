import { FormattedText } from './FormattedText';

export function WorkList({ items }: { items: string[] }) {
    return (
        <ul className="list-disc space-y-1 pl-5 leading-relaxed text-pretty">
            {items.map(item => <li key={item}><FormattedText text={item} /></li>)}
        </ul>
    );
}
