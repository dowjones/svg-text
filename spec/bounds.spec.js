import SvgText from '../src/SvgText';
import { isWordBound, isHyphen } from '../src/text';

describe('bounds', () => {

  it('uses SVG units for wrapping, bounds and bottom alignment', () => {
    const previousSvg = SvgText.svg;
    const previousStyle = SvgText.style;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 200 100');
    document.body.appendChild(svg);
    const appendChild = svg.appendChild.bind(svg);
    svg.appendChild = node => {
      if (node.nodeName === 'text') {
        node.style.fontSize = '16px';
        node.getBBox = () => ({ width: node.textContent.length * 10, height: 18 });
        node.getBoundingClientRect = () => ({ width: node.textContent.length * 20, height: 36 });
      }
      return appendChild(node);
    };
    try {
      const label = new SvgText({
        element: svg, text: 'one two', x: 5, y: 50,
        maxWidth: 80, verticalAlign: 'bottom'
      });

      expect(label.lines).toBe(1);
      expect(label.bounds.width).toBe(70);
      expect(label.bounds.height).toBe(18);
      expect(label.text.getAttribute('transform')).toBe('translate(5,48)');
    } finally {
      SvgText.svg = previousSvg;
      SvgText.style = previousStyle;
      document.body.removeChild(svg);
    }
  });

  it('recognizes whitespace as a word bound', () => {
    expect(isWordBound(' ')).toBe(true);
    expect(isWordBound('\t')).toBe(true);
    expect(isWordBound('\r')).toBe(true);
    expect(isWordBound('\n')).toBe(true);
  });

  it('recognizes - as a word bound', () => {
    expect(isWordBound('-')).toBe(true);
  });

  it('recognizes – (en dash) as a word bound', () => {
    expect(isWordBound('–')).toBe(true);
  });

  it('recognizes — (em dash) as a word bound', () => {
    expect(isWordBound('—')).toBe(true);
  });

  it('recognizes – (en dash) as a hyphen', () => {
    expect(isWordBound('–')).toBe(true);
  });

  it('recognizes - (em dash) as a hyphen', () => {
    expect(isWordBound('—')).toBe(true);
  });
});
