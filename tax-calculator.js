const brackets2027 = [
  [1878600, 666339, 0.45], [887000, 259783, 0.41],
  [695800, 185215, 0.39], [530200, 125599, 0.36],
  [383100, 79998, 0.31], [245100, 44118, 0.26], [0, 0, 0.18]
];
function estimateTax(income, ageGroup, people, months) {
  const [floor, base, rate] = brackets2027.find(([floor]) => income > floor || floor === 0);
  const gross = base + (income - floor) * rate;
  const rebate = Math.min(gross, [17820, 27585, 30834][ageGroup]);
  const medical = Math.min(gross - rebate, months * (376 * Math.min(people, 2) + 254 * Math.max(0, people - 2)));
  return { gross, rebate, medical, annual: gross - rebate - medical };
}
const taxField = name => document.getElementById('tax-' + name);
const currency = new Intl.NumberFormat('en-ZA', {style:'currency',currency:'ZAR'});
function showTax() {
  const fields = ['income','people','months'].map(taxField);
  const valid = fields.every(field => field.validity.valid);
  taxField('result').hidden = !valid;
  taxField('hint').hidden = valid;
  if (!valid) {
    taxField('hint').textContent = !taxField('income').value && !taxField('income').validity.badInput ? 'Enter your taxable income to see the estimate.' : 'Check your income and medical scheme inputs. Use whole numbers for people and months (0–12).';
    return;
  }
  const income = fields[0].valueAsNumber * Number(taxField('period').value);
  const tax = estimateTax(income, Number(taxField('age').value), fields[1].valueAsNumber, fields[2].valueAsNumber);
  const monthlyIncome = income / 12;
  const monthlyTax = Math.round(tax.annual / 12 * 100) / 100;
  const monthlyUIF = taxField('uif-status').value === 'yes'
    ? Math.round(Math.min(monthlyIncome, 17712) * 0.01 * 100) / 100 : 0;
  taxField('monthly').textContent = currency.format(monthlyTax);
  taxField('uif').textContent = currency.format(monthlyUIF);
  taxField('net').textContent = currency.format(monthlyIncome - monthlyTax - monthlyUIF);
  const list = taxField('lines');
  list.replaceChildren();
  for (const [label, value] of [['Annual taxable income',income],['Tax before rebates',tax.gross],['Age rebates applied',-tax.rebate],['Medical credit applied',-tax.medical],['Annual income tax',tax.annual]]) {
    const term = document.createElement('dt');
    const amount = document.createElement('dd');
    term.textContent = label;
    amount.textContent = currency.format(value || 0);
    list.append(term,amount);
  }
}
document.getElementById('income-tax').addEventListener('input',showTax);
showTax();