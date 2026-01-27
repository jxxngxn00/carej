import psycopg2
from flask import session
from supabase import create_client, Client
from dotenv import load_dotenv
import os
# python과 postgresSQL connect
# conn = psycopg2.connect(host='localhost', dbname='postgres', user='postgres', password='postgres', port='5432')
# cur = conn.cursor() # 커서 객체 : 실질적으로 DB에 쿼리문을 수행하고, 결과를 가져오는 역할

load_dotenv()
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY")  # 서버에서만
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

class User():

    def __init__(self, user_email, user_name, user_password, user_birth, user_gender, user_phone,
                 user_id):
        self.user_email = user_email
        self.user_name = user_name
        self.user_password = user_password
        self.user_birth = user_birth
        self.user_gender = user_gender
        self.user_phone = user_phone
        self.user_id = user_id

    # 회원가입
    def signup(self):
        supabase.table("users").insert({
            "user_email": self.user_email,
            "user_name": self.user_name,
            "user_password": self.user_password,
            "user_birth": self.user_birth,
            "user_gender": self.user_gender,
            "user_phone": self.user_phone,
            "user_id": self.user_id
        }).execute()


    # 로그인
    def login(id, password):
        return supabase.table("users").select("*").eq("user_id", id).eq("user_password", password).execute()

    
    # 우울증 및 자존감 검사 결과 저장
    def insert_d(test,test_result,test_explain):
        supabase.table("mental").insert({
            "test": test,
            "test_result": test_result,
            "test_explain": test_explain,
            "user_email": session["user_email"]
        }).execute()

    
    # 검사 결과 불러오기
    def select_test_result(test,user_email):
        return supabase.table("mental").select("test, test_result, test_explain, test_date") \
        .eq("test", test).eq("user_email", user_email).execute()


