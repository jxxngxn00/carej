const slidePage = document.querySelector(".slide-page");
const nextBtnFirst = document.querySelector(".firstNext");
const prevBtnSec = document.querySelector(".prev-1");
const nextBtnSec = document.querySelector(".next-1");
const prevBtnThird = document.querySelector(".prev-2");
const nextBtnThird = document.querySelector(".next-2");
const prevBtnFourth = document.querySelector(".prev-3");
const submitBtn = document.querySelector(".submit");
const progressText = document.querySelectorAll(".step p");
const progressCheck = document.querySelectorAll(".step .check");
const bullet = document.querySelectorAll(".step .bullet");
let current = 1;

import DB from './DB';

function email_check( email ) {    
  var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/;
  return (email !== '' && email !== undefined && regex.test(email));
}

nextBtnFirst.addEventListener("click", function(event){
  event.preventDefault();

  var nameInput = document.querySelector('.name-input');
  var name = nameInput.value;

  if (name === "") {
    alert("이름을 입력해주세요.");
    return false;
  }

  slidePage.style.marginLeft = "-25%";
  bullet[current - 1].classList.add("active");
  progressCheck[current - 1].classList.add("active");
  progressText[current - 1].classList.add("active");
  current += 1;
});

nextBtnSec.addEventListener("click", function(event){
  event.preventDefault();

  var emailInput = document.querySelector('input[type="email"]');
  var email = emailInput.value;
  var emailValid = email_check(email);

  if (!emailValid) {
    alert("유효한 이메일 주소를 입력해주세요.");
    return false;
  }

  var patt = /[0-9]{2,3}-[0-9]{3,4}-[0-9]{3,4}/;
  var telInput = document.querySelector('input[name="tel"]');
  var res = patt.test(telInput.value);
  
  if (!res) {
    alert("전화번호를 정확히 입력하여 주십시오.");
    return false;
  }

  slidePage.style.marginLeft = "-50%";
  bullet[current - 1].classList.add("active");
  progressCheck[current - 1].classList.add("active");
  progressText[current - 1].classList.add("active");
  current += 1;
});

nextBtnThird.addEventListener("click", function(event){
  event.preventDefault();
  slidePage.style.marginLeft = "-75%";
  bullet[current - 1].classList.add("active");
  progressCheck[current - 1].classList.add("active");
  progressText[current - 1].classList.add("active");
  current += 1;
});


prevBtnSec.addEventListener("click", function(event){
  event.preventDefault();
  slidePage.style.marginLeft = "0%";
  bullet[current - 2].classList.remove("active");
  progressCheck[current - 2].classList.remove("active");
  progressText[current - 2].classList.remove("active");
  current -= 1;
});
prevBtnThird.addEventListener("click", function(event){
  event.preventDefault();
  slidePage.style.marginLeft = "-25%";
  bullet[current - 2].classList.remove("active");
  progressCheck[current - 2].classList.remove("active");
  progressText[current - 2].classList.remove("active");
  current -= 1;
});
prevBtnFourth.addEventListener("click", function(event){
  event.preventDefault();
  slidePage.style.marginLeft = "-50%";
  bullet[current - 2].classList.remove("active");
  progressCheck[current - 2].classList.remove("active");
  progressText[current - 2].classList.remove("active");
  current -= 1;
});

//+DB 연결
submitBtn.addEventListener("click", function(event){
  event.preventDefault(); // 기본 동작을 취소
  var LoginInput1 = document.querySelector('.login-input1');
  var login1 = LoginInput1.value;
  var LoginInput2 = document.querySelector('.login-input2');
  var login2 = LoginInput2.value;

  if (login1  === "") {
    alert("로그인 정보를 입력해주세요.");
    return false;
  }

  if (login2  === "") {
    alert("로그인 정보를 입력해주세요.");
    return false;
  }

  // MySQL에 데이터 삽입 쿼리 실행
  const insertQuery = `INSERT INTO users (column1, column2) VALUES (?, ?)`;
  DB.query(insertQuery, [login1, login2], (err, results) => {
    if (err) {
      console.error('데이터 삽입 오류: ' + err.stack);
      return;
    }

    console.log('데이터 삽입 성공');

    bullet[current - 1].classList.add("active");
    progressCheck[current - 1].classList.add("active");
    progressText[current - 1].classList.add("active");
    current += 1;
    setTimeout(function(){
    alert("계정이 생성되었습니다.");
    location.reload();
    },800);
  });
});