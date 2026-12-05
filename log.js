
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
	console.log(n, w, acclist);

	accidsel.on('focusin', () => {

		d3.select("#accpopup").style('display', null);
		console.log('in');

	}).on('focusout', () => {

		d3.select("#accpopup").style('display', 'none');
		console.log('out');

	}).on('change', log);

}
