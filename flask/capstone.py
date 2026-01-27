from flask import Flask, request, render_template, jsonify, redirect, url_for, session
import pandas as pd
import numpy as np
import os
from flask_cors import CORS
from urllib.parse import quote
from health import health_blueprint
import json
import secrets
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from flask_caching import Cache


import models

BASE_DIR = os.path.dirname(__file__)
app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static"),
)

app.register_blueprint(health_blueprint, url_prefix='/health')
app.secret_key = secrets.token_hex(16)
cache = Cache(app, config={'CACHE_TYPE': 'simple'})
cors = CORS(app)

def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'  # 특정 도메인을 허용하려면 '*' 대신 허용할 도메인을 지정합니다.
    response.headers['Access-Control-Allow-Methods'] = 'POST'  # 허용할 HTTP 메서드를 지정합니다.
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'  # 허용할 헤더를 지정합니다.
    return response

@cache.memoize(timeout=1000)
def cached_model():
    print("chached_model")
    model = SentenceTransformer('jhgan/ko-sroberta-multitask')
    return model

@cache.memoize(timeout=1000)
def get_dataset():
    print("get_dataset")
    df=pd.read_csv(os.path.join(BASE_DIR, "wellness_dataset.csv"))
    df['embedding'] = df['embedding'].apply(json.loads)
    return df

def get_answer(user_input, model, df):
    embedding = model.encode(user_input)
    df['distance'] =df['embedding'].map(lambda x: cosine_similarity([embedding], [x]).squeeze())
    answer = df.loc[df['distance'].idxmax()]
    print(answer)
    return answer['챗봇']

model = cached_model()
df = get_dataset()

# 메인 화면
@app.route('/')
def index():
    return render_template('index.html')

#회원가입_페이지이동
@app.route('/mv_account')
def mv_account():
    return render_template('auth/account.html')

# 로그인_페이지이동
@app.route('/mv_login')
def mv_login():
    return render_template('auth/login.html')


# 멘탈테스트_안내페이지이동
@app.route('/mv_mental')
def mv_mental():
    return render_template('mental/MentalTest.html')

# 멘탈테스트_우울증_페이지이동
@app.route('/mv_depression')
def mv_depression():
    return render_template('mental/TestPage_m_2.html')

# 멘탈테스트_우울증+자존감_결과저장
@app.route('/save_result', methods=['POST'])
def save_result():
    test = request.form['test']
    test_result = request.form['test_result']
    test_explain = request.form['test_explain']
    models.User.insert_d(test, test_result, test_explain)
    return jsonify({'msg': '저장 완료!'})


# 멘탈테스트_자존감_페이지이동
@app.route('/mv_selfEsteem')
def mv_selfEsteem():
    return render_template('mental/TestPage_m_3.html')

# 신체테스트_안내페이지이동
@app.route('/mv_health')
def mv_health():
    return render_template('health/HealthTest.html')

# 신체테스트_테스트페이지이동
@app.route('/mv_healthTest')
def mv_healthTest():
    return render_template('health/TestPage_h.html')

# 상담센터_페이지이동
@app.route('/mv_map')
def mv_map():
    return render_template('map.html')

# 챗봇_페이지이동
@app.route('/chatbot', methods=['GET', 'POST'])
def chatbot():
    inp=""
    res=""
    if request.method=='POST':
        inp =request.form["inputme"]
        res=get_answer(inp, model, df)
    return render_template("chatbot.html", inp = inp,res = res)

# 마이페이지_페이지이동
@app.route('/mv_status')
def mv_status():

    user_email = session['user_email']
    results_d = models.User.select_test_result("우울증", user_email)
    results_s = models.User.select_test_result("자존감", user_email)

    result_d = []
    result_s = []
    result_d_e = []
    result_s_e = []
    for r1 in results_d:
        result_d.append(r1[1])
        result_d_e.append(r1[2])
    for r2 in results_s:
        result_s.append(r2[1])
        result_s_e.append(r2[2])
    return render_template('mypage/mystatus.html',result_d=result_d,result_s=result_s, result_d_e=result_d_e,result_s_e=result_s_e)

# 로그인
@app.route('/login', methods=['POST'])
def login():
    user_id = request.form.get('user_id')
    user_password = request.form.get('user_password')
    result = models.User.login(user_id,user_password)
    if result :
        # app.logger.info("result :: ", result)
        response = result[0] if isinstance(result, (list, tuple)) else result
        user_row = response.data[0] if response and response.data else None
        if user_row:
            session['user_name'] = user_row.get('user_name')
            session['user_email'] = user_row.get('user_email')
        return render_template('index.html')
    else :
        return render_template('auth/login.html', login_error="비밀번호가 일치하지 않습니다")

# 회원가입
@app.route('/signup', methods=['GET','POST'])
def signup():
    
    if request.method == 'GET':
        return render_template('auth/login.html')
    else :
        user_email = request.form.get('user_email')
        user_name = request.form.get('user_name')
        user_password = request.form.get('user_password')
        user_birth = request.form.get('user_birth')
        user_gender = request.form.get('user_gender')
        user_phone = request.form.get('user_phone')
        user_id = request.form.get('user_id')

        # print(user_password)

        # 객체 생성
        account = models.User(user_email, user_name, user_password, 
                              user_birth, user_gender, user_phone, user_id)

        account.signup()
        return render_template('auth/login.html')

# 로그아웃
@app.route('/logout')
def logout():
    session.clear()
    return render_template('index.html')



if __name__ == '__main__':
    app.run(port=8000, debug=True)
