import { Fragment } from 'react';

/** **bold**, or *italic* when the stars are not inside a word or a formula. */
const MARKED = /(\*\*[^*\s](?:[^*]*[^*\s])?\*\*|(?<![\p{L}\p{N}*])\*[^*\s](?:[^*]*[^*\s])?\*(?![\p{L}\p{N}*]))/u;

/** Plain text with bold and italic parts. Nothing else is formatted; HTML and links stay as written. */
export function FormattedText({ text }: { text: string }) {
    // split() with one capture group puts the marked parts at odd positions.
    return text.split(MARKED).map((part, index) => {
        if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
        return part.startsWith('**')
            ? <strong key={index}>{part.slice(2, -2)}</strong>
            : <em key={index}>{part.slice(1, -1)}</em>;
    });
}
