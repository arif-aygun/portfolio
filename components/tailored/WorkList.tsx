export function WorkList({ items }: { items: string[] }) {
    return (
        <ul className="list-disc space-y-1 pl-5 leading-relaxed">
            {items.map(item => <li key={item}>{item}</li>)}
        </ul>
    );
}
