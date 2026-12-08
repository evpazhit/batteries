
function boxes()	{

	var tab = d3.select("#boxlist");
	tab.selectAll('*').remove();

	function drawname(span, k)	{

		span.append('button').property('name','edit').attr('data-id', k).text('Edit');
		span.append('span').text(boxlist[k].name);

	}

	Object.keys(boxlist).forEach(k => {
		
		var row = tab.append('tr');
		var b = boxlist[k];
		var free = b.slots - storage.filter(s => s.boxid === k).length;

		var span = row.append('td').append('span');
		drawname(span, k);

		row.append('td').text(b.slots);
		row.append('td').text(free);
		row.append('td').classed('gray', true).text(k);
		row.append('td').append('button').attr('data-id', k).property('disabled', b.slots !== free).property('name', 'delete').text('Delete');
	
	});

	function fetchfunc(boxid, name)	{
		
		fetch(`api/getcsv.php?f=set__boxname&k=${key}&siteid=${siteid}&boxid=${boxid}&name=${to64(name)}`)
		.then(res => res.text())
		.then(res => load_data());
	
	}

	editname(tab, boxlist, drawname, boxes, fetchfunc);

	tab.selectAll('button[name="delete"]').on('click', e => {
		var boxid = e.target.dataset.id;
		tab.selectAll('button[name="delete"]').property('disabled', true);
	
		sure(d3.select(e.target), () =>
			fetch(`api/getcsv.php?f=del__box&k=${key}&siteid=${siteid}&boxid=${boxid}`)
			.then( () => load_data()), boxes);
	
	});

	d3.select("#addbox button").on('click', () => {

		var name = to64(d3.select("#boxname").property("value"));
		var slots = d3.select("#slots").property("value");

		fetch(`api/getcsv.php?f=add__toboxes&k=${key}&siteid=${siteid}&slots=${slots}&name=${name}`)
		.then(res => res.text())
		.then(res => {

			load_data();

		});

	});
			
	tab.selectAll('button[name="edit"]').property('disabled', false);

}

