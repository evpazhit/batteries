
function log()	{

	var accpopup = d3.select("#accpopup");
	accpopup.style('display', 'none');

	var tab = d3.select("#logstab");
	tab.selectAll('*').remove();

	var devtab = d3.select("#devtab");
	var devsel = devtab.property('value');
	if(devsel === "")
		devsel = 0;

	devtab.selectAll('*').remove();

	devtab.append('option').property('value', 0).text('All');
	Object.keys(devlist).forEach(k => {
		devtab.append('option').property('value', k).text(devlist[k].name);
	});
	devtab.property('value', devsel);

	var ev = [ '', 'Charged', "Put to", "Ejected from" ];
	var acclist = {};

	var accidsel = d3.select('#loghead input[name="accid"]');

	var acc = accidsel.property('value');
	acc = (acc === "") ? 0 : +acc;
	var evsel = d3.select("#evsel").property('value');

	logs.forEach(l => {

		if(acc > 0 && acc != l.acc)
			return;

		if(devsel > 0 && l.dev !== devsel)
			return;

		if(evsel > 0 && l.flg !== evsel)
			return;

		var tr = tab.append('tr').classed('flg'+l.flg, true);
		tr.append('td').text(l.date.toLocaleString("ru-ru", {dateStyle: "short", timeStyle: "short" }));
		tr.append('td').classed('gray', true).text(l.acc);
		tr.append('td').text(l.cap ? l.cap : '-');
		tr.append('td').text(ev[l.flg]);
		tr.append('td').classed('gray', l.dev ? ! devlist[l.dev].flg : false).text( l.dev ? devlist[l.dev].name : '-');
		acclist[l.acc] ??= {};
		acclist[l.acc].cap ??= l.cap;
		acclist[l.acc].flg ??= l.flg;

	});

	var n = Object.keys(acclist).length | 0;
	if(n === 0)
		n = 1;
	var w = (n / Math.sqrt(n)) | 0;
	d3.select('#acclegend').attr("colspan", w);

	n = 0;
	var acctab = d3.select("#acctab");
	acctab.selectAll('*').remove();
	var tr;

	acctab.append('tr').append('td').attr("tabindex", 0).attr("colspan", w).text('All');
	Object.keys(acclist).sort((a,b) => (+a - +b)).forEach(a => {

		if(n === 0)	{
			tr = acctab.append('tr');
			n = w;
		}
		tr.append('td').attr("tabindex", 0).classed('flg' + acclist[a].flg, true).text(a);
		n--;
	});

	function selectacc(target)	{
	
		var acc = target.outerText;
		if(acc=== 'All')
			acc = "";
		accidsel.property('value', acc);
		d3.select("#accpopup").style('display', 'none');
		log();
	
	}

	acctab.on('click', e => selectacc(e.target));

	accidsel.on('focusin', () => {

		d3.select("#accpopup").style('display', null);
	
		var x = accidsel.node().getBoundingClientRect().x;
		var y = accidsel.node().getBoundingClientRect().y;
		var h = accidsel.node().getBoundingClientRect().height;
		accpopup.style("left", +x + 'px');
		accpopup.style("top", +y + +h + 'px');

	}).on('focusout', (e) => {

		if(e.relatedTarget)
			selectacc(e.relatedTarget);

		d3.select("#accpopup").style('display', 'none');

	}).on('change', log);
	
	devtab.on('change', log);
	d3.select("#evsel").on('change', log);


}
