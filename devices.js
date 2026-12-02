
function devices()	{

	var tab = d3.select("#devlist");
	tab.selectAll('*').remove();

	Object.keys(devlist).forEach(k => {

		var row = tab.append('tr');
		var d = devlist[k];

		row.append('td').text(d.name);
		row.append('td').text(d.slots);
		row.append('td').text(k);
		if(usage[k])	{

			var str = usage[k].date + ":";
			usage[k].accs.forEach(a => str += `<span class="idlist">${a}</span>`);
			row.append('td').html(str);
			row.append('td').append('button').attr("data-id", k).text('Eject');
		} else	{
			row.append('td').html('&nbsp -');
			row.append('td').html('&nbsp -');
		}

	});

	d3.select("#adddev button").on('click', () => {

		var name = to64(d3.select("#devname").property("value"));
		var slots = d3.select("#devslots").property("value");

		fetch(`api/getcsv.php?f=add__todevices&siteid=${siteid}&slots=${slots}&name=${name}`)
		.then(res => res.text())
		.then(res => {

			load_data();

		});

	});

	tab.selectAll('button').on('click', e =>
		fetch(`api/getcsv.php?f=del__ejected&siteid=${siteid}&devid=${e.target.dataset.id}`)
		.then( () => load_data()));

}

