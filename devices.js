
function devices()	{

	var tab = d3.select("#devlist");
	tab.selectAll('*').remove();

	function drawname(span, d)  {

		span.append('button').property('name','edit').attr('data-id', d).text('Edit');
		span.append('span').text(devlist[d].name);

	}

	Object.keys(devlist).forEach(k => {

		var row = tab.append('tr');
		var d = devlist[k];

		var span = row.append('td').append('span');
		drawname(span, k);

		row.append('td').text(d.slots);
		row.append('td').text(k);
		if(usage[k])	{

			var str = usage[k].date + ":";
			usage[k].accs.forEach(a => str += `<span class="idlist">${a}</span>`);
			row.append('td').html(str);
			row.append('td').append('button').property('name', 'eject').attr("data-id", k).text('Eject');
		} else	{
			row.append('td').html('&nbsp -');
			row.append('td').append('button').property('name', 'retire').attr("data-id", k).text('Retire');
		}

	});

	function fetchfunc(devid, name)	{

		fetch(`api/getcsv.php?f=set__devname&siteid=${siteid}&devid=${devid}&name=${to64(name)}`)
		.then(res => res.text())
		.then(res => load_data());

	}

	editname(tab, devlist, drawname, devices, fetchfunc);

	d3.select("#adddev button").on('click', () => {

		var name = to64(d3.select("#devname").property("value"));
		var slots = d3.select("#devslots").property("value");

		fetch(`api/getcsv.php?f=add__todevices&siteid=${siteid}&slots=${slots}&name=${name}`)
		.then(res => res.text())
		.then(res => {

			load_data();

		});

	});

	tab.selectAll('button[name="eject"]').on('click', e =>
		fetch(`api/getcsv.php?f=del__ejected&siteid=${siteid}&devid=${e.target.dataset.id}`)
		.then( () => load_data()));

	tab.selectAll('button[name="retire"]').on('click', e => {

		var id = e.target.dataset.id;
		sure(d3.select(e.target), () => console.log(id), devices);

	});

}

function sure(target, ifyes, ifno)	{

	var text = target.text();
	var par = d3.select(target.node().parentNode);
	target.remove();

	par.append('span').text(text + '?');
	par.append('button').text('Yes').on('click', ifyes);
	par.append('button').text('No').on('click', ifno);

}


