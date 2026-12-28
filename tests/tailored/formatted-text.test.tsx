import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { FormattedText } from '@/components/tailored/FormattedText';

test.each([
    ['Hi **Örnek** team, welcome.', 'Hi <strong>Örnek</strong> team, welcome.'],
    ['*Hafif* bir **iki kelime** vurgu', '<em>Hafif</em> bir <strong>iki kelime</strong> vurgu'],
    ["**Örnek**'e merhaba", '<strong>Örnek</strong>&#x27;e merhaba'],
    ['düz metin', 'düz metin'],
    ['yarım **kalan', 'yarım **kalan'],
    ['5 * 3 * 2 ve a*b*c', '5 * 3 * 2 ve a*b*c'],
    ['** boşluklu **', '** boşluklu **'],
    ['**<b>x</b>**', '<strong>&lt;b&gt;x&lt;/b&gt;</strong>'],
    ['[x](https://example.com)', '[x](https://example.com)'],
])('%s', (text, html) => {
    expect(renderToStaticMarkup(<FormattedText text={text} />)).toBe(html);
});
