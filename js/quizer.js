let sec_per_turn = 30;

let sec = 0;
let song_count = 0;
let poster_count = 1;
let answers;
let correct = 0;
let score = 0;
let f_packages = 1;
let m_packages = 1;
let gr_packages = 1;
let hardcore_level = 1;
let options;
let skill = '';
let rate = '';
let lang = '';
let year = '';
let genre = '';
let artist_type = '';
let audioPath = 'audio/ru/';
let imgPath = 'img/';
let finalMessage = '';
let modeToggle;
let setMedia;
let rightAnswer;
let toggleFlag = false;
let withoutAnswers = false;
let isSingle = true;
let audio;
let start_count_down = false;
let rating = [];
let songs_backup;
let overall;

function mirror(txt, speed = 20, color){
$('#mirror_txt').replaceWith( '<marquee id="mirror_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function mirror_eval(txt, speed = 20, color){
$('#eval_txt').replaceWith( '<marquee id="eval_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function choose(num){
	$('#pause').show();
	let answer = '';
	if(num){
		answer = options[num-1];
	} else {
		answer = $('#answer_input').val();
	}
	start_count_down = false;
	if(audio && audio.paused){
		audio.play();
	}
	modeToggle();
	let group = songs[song_count].group;
	let song = songs[song_count].song;
	let song_year = songs[song_count].year;
	if(!song_year) {
		song_year = '';
	} else {
		song_year = ' (' + song_year + ')';
	}
	if(answer.toUpperCase() == songs[song_count].group.toUpperCase()){
		mirror_eval(rightAnswer(song_year), 20, "green");
		$("#option_" + num).addClass("green");
		correct++;
		if (!~rate.indexOf('+ ' + group)){
			$('#rate').html(rate = '<br/>+ ' + group + rate);
		}
		$('#score').html(++score);
	} else {
		mirror_eval(rightAnswer(song_year), 20, "red");
		$("#option_" + num).addClass("red");
		$('#skill').html(skill = '<br/>- ' + group + '<br/>"' + song + '"' + song_year + skill);
	}
		toggleGameButton();
		next();
}

function rightAnswer_EN(){
	return songs[song_count].song;
}

function rightAnswer_RU(year){
	return songs[song_count].group + ' "' + songs[song_count].song + '"' + year;
}

function next(){
	if(song_count==songs.length-1){
		$('#song_count').html(song_count+1);
		$('#song').css("visibility", "hidden");
		$('#mirror').show();
		let overall = songs.length
		let percent = calculatePercent(correct,overall);
		let msg = 'Верно: ' + percent + '%('
		+ correct + '/' + overall + ').';
		let color = 'red';
		if(percent>=65){
			color = 'green';
			msg+=finalMessage; 
		} else{
			msg+=' Послушайте ещё песенок и попробуйте снова.'
		}
		mirror(msg, 20, color);
		emptyOptions();
		song_count=0;
		shuffle(songs);
	} else {
		$('#song_count').html(++song_count);
		toggleLearn();
	}
}

function calculatePercent(correct,overall){
	let num = correct/overall*100;
	return parseFloat(num).toFixed(0);
}

function toggle(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
		$('.game_button').prop('disabled', true);
	} else {
		$('#learn').prop('disabled', true);
		$('.game_button').prop('disabled', false);
	}
}

function toggleLearn(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
	} else {
		$('#learn').prop('disabled', true);
	}
}

function toggleGameButton(){
	if($('.game_button').is('[disabled]')){
		$('.game_button').prop('disabled', false);
	} else {
		$('.game_button').prop('disabled', true);
	}
}

let lang_letter;

function learn(){
	hide_navi_icons();
	if(withoutAnswers){
		$('.without_answers').show();
	} else {
		$('.answer').show();
	}
	$('#pause').hide();
	$('#back').hide();
	$('#package_content').hide();
	$('#answer_input').val('');
	decolorOptions();
	modeToggle();
	toggleLearn();
	toggleGameButton();
	randomAnswers();
	setMedia();
	count_down(sec_per_turn);
	$('#mirror').hide();
}

async function sec_15(){
	if(audio.paused){
		audio.play();
		count_down(15);
	} else {
		audio.currentTime += 15;
		if(time_left < 15){
			time_left = 15;
		}
	}
}

function song_pause() {
	if(audio.paused){
		audio.play();
	} else {
		audio.pause();
	}
}

let time_left = 0;
async function count_down(end){
	start_count_down = true;
	time_left = end;
	while(start_count_down && time_left-- > 0){
		await sleep(1000);
		if(isSingle){	
			$('#sec').html(new Intl.NumberFormat().format(sec+=1));
		} else if(isP1Turn) {
			$('#p1_sec').html(new Intl.NumberFormat().format(p1_sec+=1));
		} else {
			$('#p2_sec').html(new Intl.NumberFormat().format(p2_sec+=1));
		}
	}
	if(start_count_down){
		audio.pause();
	}
}

let time_min = 0;
async function count_time(){
	while(true){
		await sleep(60000);
		$('#min').html(++time_min);
	}
}

function time_toggle() {
	$('#sec_h2').toggle();
	$('#min_h2').toggle();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function decolorOptions(){
	for(let i = 1; i <= 4; i++){
		$("#option_" + i).removeClass("red");
		$("#option_" + i).removeClass("green");
	}
}

function setAudio(){
	if(audio){
		audio.pause();
	}
	if(!songs[song_count].audioPath){
		audio = new Audio(audioPath + songs[song_count].id + '.mp3');
	} else {
		audio = new Audio(songs[song_count].audioPath + '.mp3');
	}
	audio.play();
}

function randomAnswers(){
	options = [];
	let current_answers = answers;
	current_answers = removeDuplicates(current_answers);
	let correctAnswer = songs[song_count].group;
	options.push(correctAnswer);
	removeItemOnce(current_answers,correctAnswer);
	if(current_answers.length > 4){
		removeItemOnce(answers,correctAnswer);
	} else {
		current_answers = removeItemOnce(removeDuplicates(songs.map(item=>item.group)),correctAnswer);
	}
	shuffle(current_answers);
	options.push(current_answers[0]);
	options.push(current_answers[1]);
	options.push(current_answers[2]);
	shuffle(options);
	$('#option_1').html(options[0]);
	$('#option_2').html(options[1]);
	$('#option_3').html(options[2]);
	$('#option_4').html(options[3]);
}

function skipGroup(flag, group){
	group = group.replace("#", "'");
	if(!flag.checked){
		songs = jQuery.grep(songs, function(value) {
		  return value.group != group;
		});
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	} else {
		$('.group_item').prop('checked', true);
		songs = songs_backup;
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	}
}

function emptyOptions(){
	$('#option_1').html('');
	$('#option_2').html('');
	$('#option_3').html('');
	$('#option_4').html('');
}

function removeItemOnce(arr, value) {
  var index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  }
  return arr;
}

function removeDuplicates(arr) {
	var uniqueValues = [];
	$.each(arr, function(i, el){
		if($.inArray(el, uniqueValues) === -1) uniqueValues.push(el);
	});
	return uniqueValues;
}

function shuffle(array) {
  array.sort(() => Math.random() - 0.5);
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function play_pause() {
   var mediaVideo = $("#song").get(0);
   if (mediaVideo.paused) {
       mediaVideo.play();
   } else {
       mediaVideo.pause();
  }
}

function toggleArtist(){
	if(toggleFlag){
		$('#artist').attr("src",  songs[song_count].imgPath + ".jpg");
		$('#artist').toggle();
	} else {
		toggleFlag = true;
	}
}

function load(){
	$('#answer_input').keypress(function (e) {
	  if (e.which == 13) {
		choose();
		return false;
	  }
	});	
	setup();
}

// RU songs

const ru_2000_f_icon = [
	'medium',
	'hard',
	'pop'
];

const RU_2000_F_PACK_1 = 1;
const RU_2000_F_PACK_2 = 2;
const RU_2000_F_PACK_3 = 3;

let ru_2000_f = [
	{
		pack : RU_2000_F_PACK_1,
		group : 'Ирина Дубцова',
		song : "О нём (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мика Ньютон',
		song : "Белые лошади (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Жанна Фриске',
		song : "Ла-ла-ла (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Жанна Фриске',
		song : "А на море белый песок (2009)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Жанна Фриске',
		song : "Я была (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Жасмин',
		song : "Головоломка (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Жасмин',
		song : "Дольче вита (2003)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мара',
		song : "Холодным мужчинам (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Вика Дайнеко',
		song : "Я просто сразу от тебя уйду (2006)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Вика Дайнеко',
		song : "Лейла (2008)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Вика Дайнеко',
		song : "Клякса (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Катя Лель',
		song : "-",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Катя Лель',
		song : "-",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Катя Лель',
		song : "-",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Слава',
		song : "Попутчица (2004)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Нюша',
		song : "Вою на луну (2009)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Ирина Дубцова',
		song : "Как ты там (2005)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ани Лорак',
		song : "Солнце (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Юлианна Караулова',
		song : "Я попала в сети (2004)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Юлианна Караулова',
		song : "Я кину джокер на стол (2004)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Настя Задорожная',
		song : "Буду (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Елена Терлеева',
		song : "Солнце (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Кристина Орбакайте',
		song : "Просто любить тебя (ft Авраам Руссо) (2003)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Кристина Орбакайте',
		song : "Да-ди-дам (2002)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Зара',
		song : "Недолюбила (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Евгения Отрадная',
		song : "Зачем Любовь (2008)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Евгения Отрадная',
		song : "Уходи и дверь закрой (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Елена Ваенга',
		song : "Курю (2008)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Лариса Черникова',
		song : "Тебя я ждала (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Дайкири',
		song : "Любишь - таешь",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Наталья Ветлицкая',
		song : "Изучай Меня (2004)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Наталья Ветлицкая',
		song : "Половинки (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Алёна Иванцова',
		song : "Все пройдет (1999)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Максим',
		song : "Сон (2006)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Максим',
		song : "Знаешь ли ты (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Максим',
		song : "Небо засыпай (ft Лигалайз) (2009)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Акула',
		song : "Мало (2001)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Акула',
		song : "Кислотный DJ (2001)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Света',
		song : "Твои глаза (2001)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Полина Гагарина',
		song : "Колыбельная (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Полина Гагарина',
		song : "Кому, зачем? (ft Ирина Дубцова) (2009)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Полина Гагарина',
		song : "Любовь под солнцем (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Анна Семенович',
		song : "На моря (ft Arash)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Бьянка',
		song : "Про лето (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Бьянка',
		song : "Несчастливая любовь (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Лера Массква',
		song : "7 этаж (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Линда',
		song : "Цепи и кольца (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мара',
		song : "Самолеты (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мара',
		song : "Дельфины (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : "Глюкоза",
		song : "Танцуй, Россия!!! (2008)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : "Глюкоза",
		song : "Снег идёт (2004)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Саша',
		song : "Не получилось, не срослось (2001)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Саша',
		song : "За туманом",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Саша Project',
		song : "Говорила мама"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Саша Project',
		song : "Очень Нужен Ты",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Алекса',
		song : "Где же ты (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Алекса',
		song : "Лунная Тропа (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Алекса',
		song : "Когда ты рядом (ft Тимати) (2006)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Рита Дакота',
		song : "Спички (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ангина',
		song : "Болела (2004)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ангина',
		song : "Кому какое дело (2003)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Алёна Свиридова',
		song : '17 лет',
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Алёна Свиридова',
		song : 'Самба прошедшей любви',
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Алёна Свиридова',
		song : 'Шу-би-ду',
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Наталья Подольская',
		song : 'Nobody Hurt No One (2005)'
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Наталья Подольская',
		song : 'Поздно (2004)'
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Наталья Подольская',
		song : 'Одна (2005)'
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Слава',
		song : 'Одиночество (2010)',
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Слава',
		song : 'Восьмёрка на нули (2006)'
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Анастасия Стоцкая',
		song : "Вены-реки (2003)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Анастасия Стоцкая',
		song : "Дай мне 5 минут (2004)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Анастасия Стоцкая',
		song : "Tease (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Валерия',
		song : "Ты грустишь (ft Стас Пьеха) (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Валерия',
		song : "Маленький самолёт (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Валерия',
		song : "Ключики (2006)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ани Лорак',
		song : "Shady Lady (2008)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ани Лорак',
		song : "Небеса-ладони (2009)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Кристина Орбакайте',
		song : "Май (2000)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Наталья Ветлицкая',
		song : "Мальчики (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Лера Массква',
		song : "Разные (2007)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : "Глюкоза",
		song : "Юра (2005)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Бьянка',
		song : "Мулен Руж (2008)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Линда',
		song : "Беги (2004)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Линда',
		song : "Любовь в конверте (2006)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Елена Ваенга',
		song : "Желаю (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Елена Ваенга',
		song : "Шопен (2006)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Согдиана',
		song : "Синее небо (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Согдиана',
		song : "Сердце магнит (2005)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Варвара',
		song : "Летала да пела (2005)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Варвара',
		song : "Лети на свет (2000)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Варвара',
		song : "Бабочка (2000)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Светлана Светикова',
		song : "Разве ты не знаешь? (2005)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Анжелика Агурбаш',
		song : "Я буду жить для тебя (2007)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ангел-А',
		song : "Простая Девчонка (2008)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ангел-А',
		song : "А ты меня любишь? Ага (ft DJ Slon) (2008)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Алёна Высотская',
		song : "Вижу тебя (2006)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Ариана',
		song : "Первая любовь (2002)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Блондинка Ксю',
		song : "Вместо жизни (2005)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Варвара',
		song : "Ближе (2003)",
		ignore : true
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Светлана Светикова',
		song : "Не вдвоём (2005)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Ульяна Каракоз',
		song : "Ангелы здесь больше не живут (2008)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Женя Малахова',
		song : "Мама (2004)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Юлия Ахонькова',
		song : "Конфетный мальчик (2003)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Агния Дитковските',
		song : "Самолёты (ft Рома Кенга) (2009)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Ангина',
		song : "Твоя девочка ушла (2004)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Наталья Ветлицкая',
		song : "Глаза цвета виски (2004)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Елена Терлеева',
		song : "Между мной и тобой (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мика Ньютон',
		song : "Аномалия (2005)"
	},
	{
		pack : RU_2000_F_PACK_1,
		group : 'Мика Ньютон',
		song : "В плену (2005)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Юлия Ахонькова',
		song : "Конфетный мальчик (2003)"
	},
	{
		pack : RU_2000_F_PACK_3,
		group : 'Наталья Могилевская',
		song : "Полюби меня такой (2003)"
	},
	{
		pack : RU_2000_F_PACK_2,
		group : 'Согдиана',
		song : "Ветер догнать (2008)"
	}
];

let ru_2000_f_1 =	ru_2000_f.filter(item => item.pack == 1);
let ru_2000_f_2 =	ru_2000_f.filter(item => item.pack == 2);
let ru_2000_f_3 =	ru_2000_f.filter(item => item.pack == 3);

let music = [
	{
		arr: ru_2000_f,
		lang: 'ru',
		year: '2000',
		type: 'f',
		packs: [
				{
					arr: ru_2000_f_1,
					name: 'RU 2000s Female: Medium',
				},
				{
					arr: ru_2000_f_2,
					name: 'RU 2000s Female: Hard',
				},
				{
					arr: ru_2000_f_3,
					name: 'RU 2000s Female: One Hit Wonders',
				}
			]
	}
]

let songs_to_map;
let mapping_result;
function map_songs(){
	back = back_to_current_pack;
	$('.package').hide();
	$('#mirror').hide();
	$('#map').hide();
	$('#package_content').hide();
	$('#sec_15_hist').show();
	$('#mapping_content').show();
	toggleLearn();
	for(var j=0; j < music.length; j++){
		music[j].arr = generateSongIdsWithPrefix(music[j].arr, music[j].lang, 
												music[j].year, music[j].type);
	}
	showMapping(0, "en_2000_gr", "gr");
}

function select_mapping_button(suffix, type){
	$('.gr').attr('src', 'img/chart/gr.png');
	$('.m').attr('src', 'img/chart/m.png');
	$('.f').attr('src', 'img/chart/f.png');
	let selected = 'img/chart/' + type + '_selected.png';
	$('#btn_' + suffix).attr('src', selected);
}

function showMapping(index, suffix, type){
	select_mapping_button(suffix, type);
	mapping_result = '';
	let h1_start = `<h1>`;
	let h1_end = `</h1>`;
	let br = `<br/>`;
	let hr = `<hr/>`;
	for(var j=0; j < music[index].packs.length; j++){
		mapping_result += h1_start + music[index].packs[j].name + h1_end;
		mapping_result += map_songs_format(music[index].packs[j].arr);
		mapping_result += br + hr;
	}
	$('#mapping_content').html(mapping_result);
}

function generateSongIdsWithPrefix(arr, lang, year, type){
	let prefix = lang + '_' + year + '_' + type + '_';
	let audioPath = 'audio/' + lang + '/' + year + '/' + type + '/';
	let imgPath = 'img/' + lang + '/' + year + '/' + type + '/';
	let id;
	for(var i=1; i <= arr.length; i++){
		id = 'Song (' + i + ')';
		arr[i-1].id = prefix + id;
		arr[i-1].audioPath = audioPath + id;
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generateSongIdsByPaths(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function generateSongIdsImgGroup(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generatePathsBySongName(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].audioPath = audioPath + arr[i-1].group;
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function map_songs_format(arr){
	arr = arr.filter(song => !song.ignore);
	let h2_start = `<h2 style='margin-bottom: -20px;'>`;
	let h2_end = `</h2>`;
	let h3_start = `<h3 style='font-family: serif; margin-left: 30px;' >`;
	let h3_end = `</h3>`;
	let div_start = `<div>`;
	let div_end = `</div>`;
	let br = `<br/>`;
	//let img_start = `<img width="300" height="300" src="`;
	let img_end = `.jpg" />`;
	let img_play_start = `<img class='pointer onhover' width="30" height="30" src="img/navi/play.png" onclick="playSong('`;
	let img_play_middle = `')" id='`;
	let img_play_end = `'" />`;
	let space = '&nbsp;';
	songs_to_map = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let curr_group = songs_to_map[0].group;
	//let result = img_start + songs_to_map[0].imgPath + img_end + br
	let result = h2_start + curr_group + ':' + h2_end + h3_start;
	let id;
	for(let i = 0; i < songs_to_map.length; i++){
		id = songs_to_map[i].id.replace(' ', '_').replace('(', '').replace(')', '');
		if(curr_group != songs_to_map[i].group){
			curr_group = songs_to_map[i].group;
			result += h3_end + h2_start + songs_to_map[i].group + ':' + h2_end 
			+ h3_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id
			+ img_play_middle + id + img_play_end + div_end;
		} else {
			result += div_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id 
			+ img_play_middle + id + img_play_end
			+ div_end;
		}
	}
	result += h3_end;
	return result;
}

let last_song_id;
let is_playing = false;
function playSong(audioPath, id){
	if(id == last_song_id){
		if(is_playing){
			audio.pause();
			$('#' + id).attr('src', 'img/navi/play.png');
			is_playing = false;
		} else {
			audio.play();
			$('#' + id).attr('src', 'img/navi/pause.png');
			is_playing = true;
		}
	} else {
		if(audio){
			audio.pause();
		}
		$('#' + last_song_id).attr('src', 'img/navi/play.png');
		last_song_id = id;
		is_playing = true;
		$('#' + id).attr('src', 'img/navi/pause.png');
		audio = new Audio(audioPath + '.mp3');
		audio.play();
	}
}

function getGroupNamesSorted(){
	let group_names = removeDuplicates(songs.map(item=>item.group)).sort();
	return group_names;
}

function showGroupNames(){
	songs_backup = songs;
	let group_names = getGroupNamesSorted();
	
	let tag_1 = `<h3><label class='checkbox-google'><input class='group_item' checked id='group_`;
	let tag_2 = `' type='checkbox' onchange='skipGroup(this,"`;
	let tag_3 = `");'><span class='checkbox-google-switch'></span></label> `;
	let tag_4 =	`</h3>`;
	let result = '';
	for(let i = 0; i < group_names.length; i++){
		result += tag_1 + i + tag_2 + group_names[i].replace("'", "#") + tag_3 + group_names[i] + tag_4;
	}
	$('#package_content').html(result);
	$('#package_content').show();
	toggleLearn();
}

function hide_navi_icons(){
	$('#map').hide();
	$('#mirror').hide();
	$('.settings').hide();
	
	$('#sec_15').show();
	$('#back').show();
}

let gr_package_names = [];
let package_names;

function show_packages(num){
	for(var i=1; i <= num; i++){
		if(package_names[i-1]){
			$('#package_' + i).attr("src", 'img/package/' + package_names[i-1] + ".png");
		} else {
			$('#package_' + i).attr("src", 'img/package/' + i + ".png");
		}
		$('#package_' + i).show();
	}
}

function package_num(num){
	$('#current_pack').show();
	$('#current_pack').attr('src', $('#package_' + num).attr('src'));
	$('.package').hide();
	setPathsByPack(num);
	showGroupNames();
}

function setPaths(artist_type, package_num, genre){
		let songs_str = lang + '_' + year;
			audioPath = 'audio/' + lang + '/' + year + '/';
			imgPath = 'img/' + lang + '/' + year + '/';
		if(genre){
			songs_str += '_' + genre;
			audioPath += genre + '/';
			imgPath += genre + '/';
		}
		if(artist_type){
			songs_str += '_' + artist_type;
			audioPath += artist_type + '/';
			imgPath += artist_type + '/';
		}
		if(package_num){
			songs_str += '_' + package_num;
			audioPath += package_num + '/';
			imgPath += package_num + '/';
		}
		songs = generateSongIds(eval(songs_str));
		answers = songs.map(item=>item.group);
		finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
		$('#total').html(songs.length);
		shuffle(songs);
}

function setPathsByPack(num){
	let arr = generateSongIds(eval(lang + '_' + year + '_' + artist_type));
	songs = arr.filter(song => song.pack == num && !song.ignore);
	songs.forEach(song => {
		song.audioPath = 'audio/' + lang + '/' + year + '/' + artist_type + '/' + song.id;
		song.imgPath = 'img/' + lang + '/' + year + '/' + artist_type + '/' + song.group;
	});
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	shuffle(songs);
}
	
function setMusicalAlphabet(){
	let result = [];
	let arr = generateSongIds(eval(lang + '_' + year + '_gr'));
	let arr_pack;
	audioPath = 'audio/' + lang + '/' + year + '/gr/';
	imgPath = 'img/' + lang + '/' + year + '/gr/';
	for(let i = 1; i <= gr_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Группа', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_m'));
	audioPath = 'audio/' + lang + '/' + year + '/m/';
	imgPath = 'img/' + lang + '/' + year + '/m/';
	for(let i = 1; i <= m_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнитель', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_f'));
	audioPath = 'audio/' + lang + '/' + year + '/f/';
	imgPath = 'img/' + lang + '/' + year + '/f/';
	for(let i = 1; i <= f_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнительница', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	result = result.flat();
	shuffle(result);
	songs = result.slice(0, 20);
	answers = songs.map(item=>item.group);
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	showGroupNames();
}
	
function setMusicalAlphabetPack(arr, type, audioPath, imgPath){
	shuffle(arr);
	arr = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let group = arr[0].group;
	let result = [];
	result.push(arr[0]);
	for(let i = 1; i < arr.length; i++){
		if(group == arr[i].group){
			continue;
		} else {
			group = arr[i].group;
			result.push(arr[i]);
		}
	}
	result.forEach(song => {
		song.letter = Array.from(song.group)[0];
		song.type = type;
		song.audioPath = audioPath + song.id;
		song.imgPath = imgPath + song.group;
	});
	return result;
}

function generateSongIds(arr){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
	}
	return arr;
}

let back;
let expressMode = false;
let generateSongs;
let generateArr;
let generateAudioPath;
let generateImgPath;

function setup(){
	lang = 'ru';
	year = '2000';
	artist_type = 'f';
	modeToggle = toggleArtist;
	setMedia = setAudio;
	rightAnswer = rightAnswer_RU;
	count_time();
	package_names = ru_2000_f_icon;
	show_packages(package_names.length);
	document.body.scrollTop = document.documentElement.scrollTop = 0;
	useUrlParam();
}

let pack_num;
let year_url = 'https://sunquiz.netlify.app/2000';

function useUrlParam() {
	var url_string = window.location.href; 
	var url = new URL(url_string);
	pack_num = url.searchParams.get("pack");
	if(pack_num){
		package_num(pack_num);
	}
	back = back_to_browser;
}

function back_to_browser(){
	window.location.href = year_url;
}

function back_to_current_pack(){
	back = back_to_browser;
	$('#mapping_content').hide();
	$('#sec_15_hist').hide();
	song_stop();
	$('#map').show();
	package_num(pack_num);
}

function song_stop() {
	if(audio){
		audio.pause();
		audio = null;
	}
}