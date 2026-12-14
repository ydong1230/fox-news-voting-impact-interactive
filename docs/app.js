(() => {
  'use strict';
  const data = window.FOX_DATA;
  const $ = id => document.getElementById(id);
  const number = value => Number(value).toLocaleString('en-US');
  const pp = (value, digits = 3) => (100 * value).toFixed(digits);
  const signed = (value, digits = 3) => `${value < 0 ? '−' : '+'}${Math.abs(100 * value).toFixed(digits)}`;
  const interval = row => `[${pp(row.ci_low)}, ${pp(row.ci_high)}]`;
  const names = {AK:'Alaska',AL:'Alabama',AR:'Arkansas',CA:'California',CT:'Connecticut',DE:'Delaware',FL:'Florida',HI:'Hawaii',IA:'Iowa',ID:'Idaho',IL:'Illinois',IN:'Indiana',MA:'Massachusetts',MD:'Maryland',ME:'Maine',MI:'Michigan',MN:'Minnesota',MO:'Missouri',MT:'Montana',ND:'North Dakota',NH:'New Hampshire',NJ:'New Jersey',NY:'New York',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',TN:'Tennessee',UT:'Utah',VA:'Virginia',VT:'Vermont',WI:'Wisconsin',WY:'Wyoming'};
  let selected = 4;
  const baseline = data.models.find(row => row.column === 4);
  const choices = $('model-choices');

  function addText(parent, text, x, y, attrs = {}) {
    const node = svgElement('text', {x, y, 'font-size': 13, ...attrs});
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function svgElement(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
    return node;
  }
  function drawChart(container, rows, labels, selectedRow, domain, ticks, title) {
    const width = Math.max(container.clientWidth, 280);
    const height = rows.length === 5 ? 340 : 225;
    const left = width < 450 ? 93 : 130;
    const right = 24;
    const axisY = height - 55;
    const x = value => left + ((100 * value - domain[0]) / (domain[1] - domain[0])) * (width - left - right);
    const y = index => rows.length === 5 ? 36 + index * 51 : 57 + index * 73;
    const svg = svgElement('svg', {viewBox:`0 0 ${width} ${height}`, role:'img', 'aria-label':title});
    const desc = svgElement('desc', {});
    desc.textContent = rows.map((row, index) => `${labels[index]}: ${pp(row.estimate)} percentage points, 95% interval ${pp(row.ci_low)} to ${pp(row.ci_high)}.`).join(' ');
    svg.appendChild(desc);
    ticks.forEach(tick => {
      const tickX = x(tick / 100);
      svg.appendChild(svgElement('line', {x1:tickX,y1:14,x2:tickX,y2:axisY,stroke:tick === 0 ? '#8292ac' : '#dce3ed','stroke-dasharray':tick === 0 ? '4 4' : '0'}));
      addText(svg, tick < 0 ? `−${Math.abs(tick)}` : String(tick), tickX, axisY + 23, {'text-anchor':'middle','font-size':12});
    });
    rows.forEach((row,index) => {
      const active = index === selectedRow;
      const color = active ? '#173db2' : '#8796af';
      const rowY = y(index);
      addText(svg, labels[index], left - 13, rowY + 5, {'text-anchor':'end','font-weight':active ? 700 : 500,'font-size':13});
      svg.appendChild(svgElement('line', {x1:x(row.ci_low),y1:rowY,x2:x(row.ci_high),y2:rowY,stroke:color,'stroke-width':active ? 3 : 2}));
      [row.ci_low,row.ci_high].forEach(value => svg.appendChild(svgElement('line',{x1:x(value),x2:x(value),y1:rowY-5,y2:rowY+5,stroke:color,'stroke-width':1.5})));
      svg.appendChild(svgElement('circle',{cx:x(row.estimate),cy:rowY,r:active ? 6 : 4.5,fill:color,stroke:'#fff','stroke-width':1.5}));
    });
    addText(svg,'Republican vote share · percentage points', width / 2, height - 8, {'text-anchor':'middle','font-size':12});
    container.replaceChildren(svg);
  }

  function addCell(row, value, heading = false) {
    const cell = document.createElement(heading ? 'th' : 'td');
    if (heading) cell.scope = 'row';
    cell.textContent = value;
    row.appendChild(cell);
  }
  function renderModels() {
    const model = data.models.find(row => row.column === selected);
    [...choices.children].forEach(button => {
      const active = Number(button.dataset.column) === selected;
      button.setAttribute('aria-checked', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $('model-name').textContent = model.label;
    $('model-description').textContent = model.description;
    $('main-estimate').replaceChildren(document.createTextNode(signed(model.estimate)));
    const unit = document.createElement('small'); unit.textContent = 'percentage points';
    $('main-estimate').appendChild(unit);
    $('main-interval').textContent = `95% interval: ${pp(model.ci_low)} to ${pp(model.ci_high)} points`;
    drawChart($('model-chart'),data.models,['No controls','Population','Cable','Districts','Counties'],selected-1,[-1.1,1.45],[-1,-.5,0,.5,1],`Fox News estimates across five models. Selected model: ${model.label}`);
    const body = $('model-table').tBodies[0]; body.replaceChildren();
    const rows = $('selected-only').checked ? [model] : data.models;
    rows.forEach(item => {
      const row = document.createElement('tr');
      row.classList.toggle('is-selected', item.column === selected);
      addCell(row,item.label);
      addCell(row,pp(item.estimate));
      addCell(row,pp(item.cluster_se));
      addCell(row,interval(item));
      addCell(row,number(item.n));
      body.appendChild(row);
    });
    let reading = model.ci_low > 0 ? 'The interval is entirely above zero.' : 'The interval includes zero, so this model does not precisely distinguish the estimate from no difference.';
    if (selected === 4) reading += ' This district model is our PS3 benchmark.';
    if (selected === 5) reading += ' The county standard error differs slightly from the published one; see the replication note below.';
    $('model-reading').textContent = reading;
  }
  data.models.forEach(model => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'model-choice';
    button.role = 'radio'; button.dataset.column = model.column;
    button.textContent = model.label;
    button.addEventListener('click', () => {selected = model.column; renderModels();});
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') selected = 1;
      else if (event.key === 'End') selected = 5;
      else selected = ((selected - 1 + (['ArrowRight','ArrowDown'].includes(event.key) ? 1 : -1) + 5) % 5) + 1;
      renderModels(); choices.querySelector(`[data-column="${selected}"]`).focus();
    });
    choices.appendChild(button);
  });
  $('selected-only').addEventListener('change',renderModels);
  $('download-models').addEventListener('click', () => {
    const rows = $('selected-only').checked ? data.models.filter(model => model.column === selected) : data.models;
    const csv = ['comparison,estimate_pp,clustered_se_pp,ci_low_pp,ci_high_pp,n',...rows.map(model => [model.label,pp(model.estimate),pp(model.cluster_se),pp(model.ci_low),pp(model.ci_high),model.n].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');link.href=url;link.download='fox-news-main-results.csv';link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });

  const select = $('robust-choice');
  const fullOption = document.createElement('option');fullOption.value='full';fullOption.textContent='Full sample';select.appendChild(fullOption);
  const group = document.createElement('optgroup');group.label='Remove one state';
  data.states.forEach(row => {
    const option = document.createElement('option');option.value=`state:${row.omitted_state}`;
    option.textContent=`Without ${names[row.omitted_state] || row.omitted_state}`;group.appendChild(option);
  });
  select.appendChild(group);
  const weightGroup = document.createElement('optgroup');weightGroup.label='Change the weights';
  const equalOption = document.createElement('option');equalOption.value='equal';equalOption.textContent='Equal town weights';weightGroup.appendChild(equalOption);select.appendChild(weightGroup);
  select.value='state:NY';

  function renderRobustness() {
    const key = select.value;
    let result, label, description, reading;
    if (key.startsWith('state:')) {
      const state = key.slice(6);
      result = data.states.find(row => row.omitted_state === state);
      label = `Without ${state}`;
      description = `Remove ${names[state] || state} and repeat the weighted district model. ${number(result.n)} towns remain.`;
      reading = result.ci_low > 0 ? 'The estimate stays positive and its 95% interval remains above zero. This state alone does not explain the positive finding.' : 'The point estimate stays positive, but the interval includes zero. There is less precise evidence for a positive effect without this state.';
    } else if (key === 'equal') {
      result = data.weights[1]; label='Equal weights';
      description='Give every town the same weight, keeping the full sample and all controls.';
      reading='The estimate is smaller and the interval includes zero. The result is sensitive to how much influence each town receives.';
    } else {
      result=baseline;label='Full sample';
      description='The original district comparison, using 1996 turnout weights for all 9,256 towns.';
      reading='This is the benchmark used in our replication. Explore a state omission or equal weights to see how it changes.';
    }
    $('robust-description').textContent=description;
    $('robust-estimate').textContent=`${signed(result.estimate)} points`;
    $('robust-status').textContent=result.ci_low > 0 ? '95% interval above zero' : '95% interval includes zero';
    $('robust-reading').textContent=reading;
    const rows=key === 'full' ? [baseline] : [baseline,result];
    const labels=key === 'full' ? ['Full sample'] : ['Full sample',label];
    drawChart($('robust-chart'),rows,labels,rows.length-1,[-.4,1],[-.4,0,.4,.8],`${label} compared with the full-sample district model`);
    const body=$('robust-table').tBodies[0];body.replaceChildren();
    rows.forEach((row,index) => {
      const tr=document.createElement('tr');
      [labels[index],pp(row.estimate),interval(row),number(row.n)].forEach(value=>addCell(tr,value));
      body.appendChild(tr);
    });
  }
  select.addEventListener('change',renderRobustness);
  let resizeTimer;
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{renderModels();renderRobustness();},100);});
  renderModels();renderRobustness();
})();
