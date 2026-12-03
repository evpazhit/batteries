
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
		row.append('td').text(k);
		row.append('td').append('button').attr('data-id', k).property('disabled', b.slots !== free).property('name', 'delete').text('Delete');
	
	});

	tab.selectAll('button[name="edit"]').on('click', e => {

		var span = d3.select(e.target.parentNode);
		var id = e.target.dataset.id;

		span.selectAll('*').remove();
		span = span.append('span');
		span.append('button').property('name', 'cancel').html('&#x274C;');
		span.append('input').attr('type', 'text').property('value', boxlist[id].name);
		span.append('button').property('name', 'ok').html('&#x2705;');

		span.select('button[name="cancel"]').on('click', () => {

			span.selectAll('*').remove();
			drawname(span,id);
			boxes();

		});

		span.select('button[name="ok"]').on('click', () => {

			var name = span.select('input[type="text"]').property('value');
			fetch(`api/getcsv.php?f=set__boxname&siteid=${siteid}&boxid=${id}&name=${to64(name)}`)
			.then(res => res.text())
			.then(res => load_data());

		});

		tab.selectAll('button[name="edit"]').property('disabled', true);

	});

	tab.selectAll('button[name="delete"]').on('click', e => {
		var boxid = e.target.dataset.id;
		d3.select(e).property('disabled', true);
	
		fetch(`api/getcsv.php?f=del__box&siteid=${siteid}&boxid=${boxid}`)
		.then( () => load_data());
	
	});

	d3.select("#addbox button").on('click', () => {

		var name = to64(d3.select("#boxname").property("value"));
		var slots = d3.select("#slots").property("value");

		fetch(`api/getcsv.php?f=add__toboxes&siteid=${siteid}&slots=${slots}&name=${name}`)
		.then(res => res.text())
		.then(res => {

			load_data();

		});

	});
			
	tab.selectAll('button[name="edit"]').property('disabled', false);

}

