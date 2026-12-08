function main()	{

	var link = d3.select("#link");

	d3.select("#login").on('click', () => {

		var name = d3.select("#name").property('value');
		var pass = d3.select("#pass").property('value');
		
		link.selectAll('*').remove();

		fetch(`api/getcsv.php?f=get__hash&name=${to64(name)}&pass=${to64(pass)}`)
		.then(res => res.text())
		.then(l => {

			var wl = window.location;
			var pn = wl.pathname.replace(/index.html/, '');
			var key = l.trim();
			var href = `${wl.protocol}//${wl.hostname}${pn}b.html?k=${key}`;

			link.append('a').attr('href', href).text(href);

			draw_site(key);
		
		});

	});

}

function draw_site(key)	{

	var sites = {};
	fetch(`api/getcsv.php?f=get__sitestat&k=${key}`)
	.then(res => res.text())
	.then(res => {

		res.split('\n').forEach(s => {

			if(s.length === 0)
				return;

			var arr = s.split('\t');

			sites[arr[0]] = {
				name: from64(arr[1]),
				devices: (arr[2] === '\\N') ? 0 : +arr[2],
				boxes:   (arr[3] === '\\N') ? 0 : +arr[3],
				inuse:   (arr[5] === '\\N') ? 0 : +arr[5],
				instor:  (arr[6] === '\\N') ? 0 : +arr[6],
				total:   (arr[4] === '\\N') ? 0 : +arr[4]
			};

		});

		var tab = d3.select("#sitetab");
		tab.selectAll('*').remove();

		Object.keys(sites).forEach(k => {

			var s = sites[k];
			var tr = tab.append('tr');
		
			tr.append('td').text(s.name);
			tr.append('td').classed('gray', true).text(k);
			tr.append('td').text(s.total);
			tr.append('td').text(s.inuse);
			tr.append('td').text(s.instor);
			tr.append('td').text(s.total - s.inuse - s.instor);
			tr.append('td').text(s.devices);
			tr.append('td').text(s.boxes);

		});

	});

}




function to64(str)  {
	return btoa( String.fromCodePoint(...new TextEncoder().encode(str))).replaceAll('+','_');
}

function from64(str) {
	return new TextDecoder().decode(Uint8Array.from(atob(str.replaceAll('_', '+')), (m) => m.codePointAt(0)));
}

