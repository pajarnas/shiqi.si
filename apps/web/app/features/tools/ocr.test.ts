import { describe, expect, it } from 'vitest';
import { joinResults, langKey, tidyText } from './ocr';

describe('langKey', () => {
  it('joins in display order and drops duplicates', () => {
    expect(langKey(['chi_sim', 'eng', 'chi_sim'])).toBe('eng+chi_sim');
    expect(langKey([])).toBe('');
  });
});

describe('tidyText', () => {
  it('removes spaces between Chinese characters', () => {
    expect(tidyText('你 好 ， 世 界')).toBe('你好，世界');
  });

  it('keeps spaces next to Latin text', () => {
    expect(tidyText('打开 Outlook 和 OneNote')).toBe('打开 Outlook 和 OneNote');
    expect(tidyText('Hello world')).toBe('Hello world');
  });

  it('can leave the spacing alone', () => {
    expect(tidyText('你 好', false)).toBe('你 好');
  });

  it('trims trailing spaces and extra blank lines', () => {
    expect(tidyText('a  \r\n\n\n\nb \n')).toBe('a\n\nb');
  });
});

describe('joinResults', () => {
  it('returns a single text as is', () => {
    expect(joinResults([{ name: 'a.png', text: 'hi' }])).toBe('hi');
  });

  it('heads each block with its file name', () => {
    expect(
      joinResults([
        { name: 'a.png', text: 'one' },
        { name: 'b.png', text: 'two' },
      ]),
    ).toBe('[a.png]\none\n\n[b.png]\ntwo');
  });
});
