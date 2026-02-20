import os
import psycopg2
from flask import session
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()


def _get_conn():
    database_url = os.getenv("DATABASE_URL")
    if database_url:
        return psycopg2.connect(database_url)

    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        dbname=os.getenv("DB_NAME", "postgres"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "postgres"),
        port=os.getenv("DB_PORT", "5432"),
    )


def _get_supabase():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_ANON_KEY")
    if url and key:
        return create_client(url, key)
    return None


class User:
    def __init__(self, user_email, user_name, user_password, user_birth, user_gender, user_phone, user_id):
        self.user_email = user_email
        self.user_name = user_name
        self.user_password = user_password
        self.user_birth = user_birth
        self.user_gender = user_gender
        self.user_phone = user_phone
        self.user_id = user_id

    def signup(self):
        supabase = _get_supabase()
        if supabase:
            return supabase.table("users").insert(
                {
                    "user_email": self.user_email,
                    "user_name": self.user_name,
                    "user_password": self.user_password,
                    "user_birth": self.user_birth,
                    "user_gender": self.user_gender,
                    "user_phone": self.user_phone,
                    "user_id": self.user_id,
                }
            ).execute()

        query = """
            INSERT INTO users (user_email, user_name, user_password, user_birth, user_gender, user_phone, user_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        account = (
            self.user_email,
            self.user_name,
            self.user_password,
            self.user_birth,
            self.user_gender,
            self.user_phone,
            self.user_id,
        )
        conn = _get_conn()
        try:
            with conn:
                with conn.cursor() as cur:
                    cur.execute(query, account)
        finally:
            conn.close()

    @staticmethod
    def login(user_id, password):
        supabase = _get_supabase()
        if supabase:
            return (
                supabase.table("users")
                .select("*")
                .eq("user_id", user_id)
                .eq("user_password", password)
                .execute()
            )

        query = """SELECT * FROM users WHERE user_id=%s AND user_password=%s"""
        account = (user_id, password)
        conn = _get_conn()
        try:
            with conn.cursor() as cur:
                cur.execute(query, account)
                return cur.fetchall()
        finally:
            conn.close()

    @staticmethod
    def insert_d(test, test_result, test_explain):
        supabase = _get_supabase()
        if supabase:
            return supabase.table("mental").insert(
                {
                    "test": test,
                    "test_result": test_result,
                    "test_explain": test_explain,
                    "user_email": session["user_email"],
                }
            ).execute()

        query = """
            INSERT INTO mental (test, test_result, test_explain, user_email)
            VALUES (%s, %s, %s, %s)
        """
        result = (test, test_result, test_explain, session["user_email"])
        conn = _get_conn()
        try:
            with conn:
                with conn.cursor() as cur:
                    cur.execute(query, result)
        finally:
            conn.close()

    @staticmethod
    def select_test_result(test, user_email):
        supabase = _get_supabase()
        if supabase:
            return (
                supabase.table("mental")
                .select("test, test_result, test_explain, test_date")
                .eq("test", test)
                .eq("user_email", user_email)
                .execute()
            )

        query = """
            SELECT test, test_result, test_explain, test_date
            FROM mental
            WHERE test=%s AND user_email=%s
        """
        conn = _get_conn()
        try:
            with conn.cursor() as cur:
                cur.execute(query, (test, user_email))
                return cur.fetchall()
        finally:
            conn.close()
