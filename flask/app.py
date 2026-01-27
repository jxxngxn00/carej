import json
import pandas as pd
import secrets
from flask import Flask, request, render_template, session
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from flask_caching import Cache
#from jinja2 import Template

#model = SentenceTransformer('jhgan/ko-sroberta-multitask')

#print("파일 읽기")
#df = pd.read_csv('wellness_dataset.csv')
#print("df읽어옴")
#print("model시작")
#model = SentenceTransformer('jhgan/ko-sroberta-multitask')
#print("model끝")

#def chatb(user):
#    embedding = model.encode(user)
#    df['similarity'] = df['embedding'].map(lambda x: cosine_similarity([embedding], [x]).squeeze())
#    answer = df.loc[df['distance'].idxmax()]
#    return answer['챗봇']

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)
cache = Cache(app, config={'CACHE_TYPE': 'simple'})



@cache.memoize(timeout=500)
def cached_model():
    print("chached_model")
    model = SentenceTransformer('jhgan/ko-sroberta-multitask')
    return model

@cache.memoize(timeout=500)
def get_dataset():
    print("get_dataset")
    df=pd.read_csv('wellness_dataset.csv')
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

@app.route('/', methods=['GET', 'POST'])
def chatbot():
    inp=""
    res=""
    if request.method=='POST':
        inp =request.form["inputme"]
        res=get_answer(inp, model, df)
    return render_template("chatbot.html", inp = inp,res = res)

#@app.route('/', methods=['GET', 'POST'])
#def chatbot():
    #if 'generated' not in session:
    #    session['generated']=[]

    #if 'past' not in session:
    #    session['past']=[]
    
    #if request.method =='POST':
    #    user_input = request.form['user_input']
    #    answer = get_answer(user_input, cached_model(), get_dataset())

    #    session['past'].append(user_input)
    #    session['generated'].append(answer)

#    return render_template('chatbot.html', messages=zip(session['past'], session['generated']))

#if __name__ == '__main__':
    #app.secret_key = secrets.token_hex(16)
#    app.run(debug=True)

#@app.route('/', methods=['GET', 'POST'])
#def hello():
#    inp=""
#    res=""
#    if request.method=='POST':
#        inp =request.form["inputme"]
#        res=chatb(inp)
#    return render_template("chatbot.html", res = res)


#@app.route('/method', methods=['POST'])
#def method():
#    num =request.form["inputme"]
#    return "".format(num)

#모델로드 최초 한번만 로드하고 cache해서 사용
#@st.cache(allow_output_mutation=True)
#def cached_model():
#    model = SentenceTransformer('jhgan/ko-sroberta-multitask')
#    return model

#임베딩을 계산한것도 cache를 해서 저장
#@st.cache(allow_output_mutation=True)
#def get_dataset():
#    df = pd.read_csv('wellness_dataest.csv')
#    df['embedding'] = df['embedding'].apply(json.loads)
#    return df

#model = cached_model()
#df = get_dataset()

#챗봇이 대화한 내용 저장 generated
#if 'generated' not in st.session_state:
#    st.session_state['generated']=[]
#내가 대화한 내용을 저장 past
#if 'past' not in st.session_state:
#    st.session_state['past']=[]
#form을 만들어서 유저 input#sumitted 전송버튼
#with st.form('form', clear_on_submit=True):
#    user_input = st.text_input('당신: ', '')
#    submitted =st.form_submit_button('전송')

#sumitted과 user_input 이 있으면 embedding 하기
#if submitted and user_input:
#    embedding =model.encode(user_input)

    #답변 뽑아내기
#    df['distance'] =df['embedding'].map(lambda x: cosine_similarity([embedding], [x]).squeeze())
#    answer = df.loc[df['distance'].idxmax()]

    #사용자입력과 답변 저장
#    st.session_state.past.append(user_input)
#    st.session_state.generated.append(answer['챗봇'])

#메세지 표시
#for i in range(len(st.session_state['past'])):
#    message(st.session_state['past'][i], is_user=True, key=str(i) + '_user')
#    if len(st.session_state['generated'])>1:
#        message(st.session_state['generated'][i], key=str(i)+'_bot')

#df = pd.read_csv('wellness_dataest.csv')
#model = SentenceTransformer('jhgan/ko-sroberta-multitask')

#def chatb(user):
#    embedding = model.encode(user)
#    df['similarity'] = df['embedding'].map(lambda x: cosine_similarity([embedding], [x]).squeeze())
#    answer = df.loc[df['distance'].idxmax()]
#    return answer['챗봇']
