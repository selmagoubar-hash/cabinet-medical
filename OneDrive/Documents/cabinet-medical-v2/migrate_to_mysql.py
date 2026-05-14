"""
Safely migrate the project data from SQLite to MySQL.

Prerequisites:
1. Install mysqlclient in the backend virtualenv:
   pip install mysqlclient
2. Create the MySQL database with utf8mb4:
   CREATE DATABASE cabinet_medical CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
3. Set MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_HOST and MYSQL_PORT as needed.

Run from the repository root:
   python migrate_to_mysql.py
"""

import os
import subprocess
import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / 'backend'
FIXTURE_PATH = ROOT_DIR / 'sqlite_data_dump.json'


def run_manage(command, env=None):
    subprocess.run(
        [sys.executable, 'manage.py', *command],
        cwd=BACKEND_DIR,
        env={**os.environ, **(env or {})},
        check=True,
    )


def main():
    print('Dumping SQLite data...')
    with FIXTURE_PATH.open('w', encoding='utf-8') as fixture:
        subprocess.run(
            [
                sys.executable,
                'manage.py',
                'dumpdata',
                '--natural-foreign',
                '--natural-primary',
                '--exclude',
                'contenttypes',
                '--exclude',
                'auth.Permission',
                '--indent',
                '2',
            ],
            cwd=BACKEND_DIR,
            stdout=fixture,
            check=True,
        )

    mysql_env = {'DATABASE_ENGINE': 'mysql'}

    print('Applying migrations to MySQL...')
    run_manage(['migrate'], env=mysql_env)

    print('Loading data into MySQL...')
    run_manage(['loaddata', str(FIXTURE_PATH)], env=mysql_env)

    print('Migration completed successfully.')
    print(f'Data fixture kept at: {FIXTURE_PATH}')


if __name__ == '__main__':
    main()
