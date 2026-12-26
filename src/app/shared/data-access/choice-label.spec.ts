import { choiceText } from './choice-label';
describe('Printed choice labels', () => {
  it('strips only a complete unambiguous printed sequence, including shuffled choices', () => {
    const options=['B. \\(\\frac{31}{29}\\)', 'D. 7', 'A. 8', 'C. 9'];
    expect(options.map(value=>choiceText(value,options))).toEqual(['\\(\\frac{31}{29}\\)','7','8','9']);
    const lowercase=['a) Hình A','b) Hình B'];
    expect(lowercase.map(value=>choiceText(value,lowercase))).toEqual(['Hình A','Hình B']);
  });
  it('preserves answers, symbols, bare labels, unusual and ambiguous text', () => {
    for (const list of [['A','B'],['>','=','<'],['A. Một','Hai'],['A. Cùng','B. Cùng'],['A. X','C. Y'],['Hình A','Hình B']]) {
      expect(list.map(value=>choiceText(value,list))).toEqual(list);
    }
  });
});
