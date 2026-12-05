
function log()	{

	var tab = d3.select("#logstab");
	tab.selectAll('*').remove();

	var ev = [ '', 'Charged', "Put to", "Ejected from" ];
	var acclist = {};
	var accidsel = d3.select('#loghead input[name="accid"]');

	var acc = accidsel.property('value');
	acc = (acc === "") ? 0 : +acc;

	logs.forEach(l => {

		if(acc > 0 && acc != l.acc)
			return;

		var tr = tab.append('tr');
		tr.append('td').text(l.date.toLocaleString("ru-ru", {dateStyle: "short", timeStyle: "short" }));
		tr.append('td').text(l.acc);
		tr.append('td').text(l.cap ? l.cap : '-');
		tr.append('td').text(ev[l.flg]);
		tr.append('td').text( l.dev ? devlist[l.dev].name : '-');
		acclist[l.acc] ??= {};
		acclist[l.acc].cap ??= l.cap;
		acclist[l.acc].flg ??= l.flg;

	});

	d3.select("#accpopup").style('display', 'none');

	var n = Object.keys(acclist).length | 0;
	if(n === 0)
		n = 1;
	var w = (n / Math.sqrt(n)) | 0;
	d3.select('#acclegend').attr("colspan", w);

	n = 0;
	var acctab = d3.select("#acctab");
	acctab.selectAll('*').remove();
	var tr;

	acctab.append('tr').append('td').attr("tabindex", 0).attr("colspan", w).text('Clear');
	Object.keys(acclist).sort((a,b) => (+a - +b)).forEach(a => {

		if(n === 0)	{
			tr = acctab.append('tr');
			n = w;
		}
		tr.append('td').attr("tabindex", 0).classed('flg' + acclist[a].flg, true).text(a);
		n--;
	});

	acctab.on('click', e => console.log('cl', e));

	accidsel.on('focusin', () => {

		d3.select("#accpopup").style('display', null);
		console.log('in');

	}).on('focusout', (e) => {

		d3.select("#accpopup").style('display', 'none');
		console.log('out', e);

	}).on('change', log);

}
