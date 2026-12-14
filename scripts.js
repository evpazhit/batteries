
var siteid=0;

var storage = [];
var boxlist = {};
var devlist = {};
var accbox  = {};	// storage placement
var usage   = {};
var ejected = [];	// list of ejected accid
var accs = [];
var logs = [];
var sites = {};
var key = '';

function main() {

	var sitelist = d3.select("#sitelist");
	sitelist.selectAll('*').remove();
	var tabs = d3.select('#tabs').selectAll('input');
	sites = {};

	key = window.location.search.replace(/.*k=(\w{10}).*/, '$1');
	if(key === '')
		window.location.href = window.location.pathname.replace(/[/][^/]+$/, '/');

	fetch("api/getcsv.php?f=get__sites&k="+key)
	.then(res => res.text())
	.then(res => {

		res.split('\n').forEach(s => {

			if(s.length === 0)
				return;

			var arr = s.split('\t');

			if(+arr[2])
				sitelist.append('option').property('value', arr[0]).text(from64(arr[1]));

		});
		d3.select('#charge input[type="date"]').property('value', (new Date()).toISOString().slice(0,10));
		load_data();

	});

	sitelist.on('change', () => {

		load_data();

	});

	function hidetabs()	{

		tabs.each( function() { d3.select("#" + this.value).classed('hidden', !this.checked) } );

	}

	tabs.on('click', () => hidetabs());
	hidetabs();

	d3.select("#addsitebutton").on('click', () => {

		var name = to64(d3.select("#addsite").property('value'));
		fetch(`api/getcsv.php?f=add__site&k=${key}&name=${name}`)
		.then(res => res.text())
		.then(res => main());

	});

}

function load_data()	{

	if(d3.select("#sitelist").select("option:checked").empty())
		return;

	siteid = + d3.select("#sitelist").select("option:checked").property("value");

	boxlist = {};
	devlist = {};
	usage   = {};
	storage.length = 0;
	ejected.length = 0;
	accs.length = 0;
	logs.length = 0;

	var proms = [];
	
	proms.push(fetch(`api/getcsv.php?f=get__sitestat&k=${key}`)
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

		})

	);

	proms.push(fetch(`api/getcsv.php?f=get__storage&k=${key}&siteid=${siteid}`)
		.then( res => res.text() )
		.then( res => {

			var tab = d3.select("#storagetable");

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				var arr = s.split('\t');
				storage.push( {
					acc: arr[0],
					boxid: arr[1],
					slot: arr[2],
					cap: arr[3],
					date: new Date(arr[4])
				});

			});

			storage.map(s => accbox[s.acc] = s);

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__boxes&k=${key}&siteid=${siteid}`)
		.then( res => res.text() )
		.then( res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				var arr = s.split('\t');
				boxlist[arr[0]] = {
					name: from64(arr[2]),
					slots: +arr[1]
				};

			});

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__devices&k=${key}&siteid=${siteid}`)
		.then(res => res.text())
		.then(res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				var arr = s.split('\t');
				devlist[arr[0]] = {
					name: from64(arr[1]),
					slots: +arr[2],
					flg: +arr[3]
				};

			});

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__usage&k=${key}&siteid=${siteid}`)
		.then(res => res.text())
		.then(res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				var arr = s.split('\t');
				usage[arr[1]] ??= {
					date: arr[0],
					accs: []
				};
					usage[arr[1]].accs.push(arr[2]);

			});

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__ejected&k=${key}&siteid=${siteid}`)
		.then(res => res.text())
		.then(res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				ejected.push(s);

			});

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__accs&k=${key}&siteid=${siteid}`)
		.then(res => res.text())
		.then(res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				accs.push(+s);

			});

		})
	);

	proms.push(fetch(`api/getcsv.php?f=get__log&k=${key}&siteid=${siteid}`)
		.then(res => res.text())
		.then(res => {

			res.split('\n').forEach(s => {

				if(s.length === 0)
					return;

				var arr = s.split('\t');
				logs.push({
					date: new Date(arr[0]),
					flg: arr[1],
					acc: arr[2],
					dev: (arr[3] === '\\N') ? null : arr[3],
					cap: +arr[4]
				});

			});

		})
	);

	Promise.all( proms )
	.then( () => {

		charge();
		refresh();
		boxes();
		devices();
		use();
		log();
		admin();

	});

}


////// Utils

function to64(str)  {
	return btoa( String.fromCodePoint(...new TextEncoder().encode(str))).replaceAll('+','_');
}

function from64(str) {
	return new TextDecoder().decode(Uint8Array.from(atob(str.replaceAll('_', '+')), (m) => m.codePointAt(0)));
}

function editname(tab, list, nameFunc, selfFunc, fetchFunc)	{

	tab.selectAll('button[name="edit"]').on('click', e => {

		var span = d3.select(e.target.parentNode);
		var id = e.target.dataset.id;

		span.selectAll('*').remove();
		span = span.append('span');
		span.append('button').property('name', 'cancel').html('&#x274C;');
		span.append('input').attr('type', 'text').property('value', list[id].name);
		span.append('button').property('name', 'ok').html('&#x2705;');

		span.select('button[name="cancel"]').on('click', () => {

			span.selectAll('*').remove();
			nameFunc(span, id);
			selfFunc();

		});

		span.select('button[name="ok"]').on('click', () => {

			var name = span.select('input[type="text"]').property('value');
			fetchFunc(id, name);

		});

		tab.selectAll('button[name="edit"]').property('disabled', true);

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


