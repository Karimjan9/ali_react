#!/usr/bin/env python3
"""
SkillSwap - Full Stack Starter Script (Cross-platform)
Bu script frontend va backendni birga ishga tushiradi
"""

import os
import sys
import time
import signal
import subprocess
import platform
from pathlib import Path

# Colors for terminal output
class Colors:
    GREEN = '\033[0;32m'
    BLUE = '\033[0;34m'
    YELLOW = '\033[1;33m'
    RED = '\033[0;31m'
    BOLD = '\033[1m'
    NC = '\033[0m'  # No Color

# Disable colors on Windows (unless using modern terminal)
if platform.system() == 'Windows' and not os.environ.get('WT_SESSION'):
    Colors.GREEN = Colors.BLUE = Colors.YELLOW = Colors.RED = Colors.BOLD = Colors.NC = ''

def print_header():
    """Print startup header"""
    print(f"{Colors.BOLD}╔═══════════════════════════════════════════════════════════════╗{Colors.NC}")
    print(f"{Colors.BOLD}║          🚀 SkillSwap - FULL STACK LAUNCHER 🚀             ║{Colors.NC}")
    print(f"{Colors.BOLD}╚═══════════════════════════════════════════════════════════════╝{Colors.NC}")
    print()

def check_requirements():
    """Check if all requirements are met"""
    errors = []
    
    # Check backend virtual environment
    backend_venv = Path('backend/venv')
    if not backend_venv.exists():
        errors.append(f"{Colors.RED}❌ Backend virtual environment topilmadi!{Colors.NC}")
        errors.append(f"{Colors.YELLOW}   Yaratish: cd backend && python3 -m venv venv{Colors.NC}")
    
    # Check frontend node_modules
    frontend_modules = Path('frontend/node_modules')
    if not frontend_modules.exists():
        errors.append(f"{Colors.RED}❌ Frontend dependencies topilmadi!{Colors.NC}")
        errors.append(f"{Colors.YELLOW}   O'rnatish: cd frontend && npm install{Colors.NC}")
    
    if errors:
        for error in errors:
            print(error)
        return False
    
    return True

def start_backend():
    """Start Django backend server"""
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    print(f"{Colors.GREEN}✅ Backend serverni ishga tushirish (Port 8000)...{Colors.NC}")
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    
    # Determine activation script based on OS
    if platform.system() == 'Windows':
        activate_script = 'venv\\Scripts\\activate.bat'
        python_cmd = 'venv\\Scripts\\python.exe'
    else:
        activate_script = 'venv/bin/activate'
        python_cmd = 'venv/bin/python'
    
    # Start backend process
    backend_process = subprocess.Popen(
        [python_cmd, 'manage.py', 'runserver'],
        cwd='backend',
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        universal_newlines=True,
        bufsize=1
    )
    
    return backend_process

def start_frontend():
    """Start Next.js frontend server"""
    print()
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    print(f"{Colors.GREEN}✅ Frontend serverni ishga tushirish (Port 3000)...{Colors.NC}")
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    
    # Start frontend process
    frontend_process = subprocess.Popen(
        ['npm', 'run', 'dev'],
        cwd='frontend',
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        universal_newlines=True,
        bufsize=1
    )
    
    return frontend_process

def print_success():
    """Print success message with URLs"""
    print()
    print(f"{Colors.GREEN}╔═══════════════════════════════════════════════════════════════╗{Colors.NC}")
    print(f"{Colors.GREEN}║           ✨ SkillSwap MUVAFFAQIYATLI ISHGA TUSHDI! ✨       ║{Colors.NC}")
    print(f"{Colors.GREEN}╚═══════════════════════════════════════════════════════════════╝{Colors.NC}")
    print()
    print(f"{Colors.YELLOW}🌐 Frontend:{Colors.NC}  http://localhost:3000")
    print(f"{Colors.YELLOW}🔧 Backend:{Colors.NC}   http://localhost:8000")
    print(f"{Colors.YELLOW}📚 API Docs:{Colors.NC}  http://localhost:8000/api/docs/")
    print(f"{Colors.YELLOW}👨‍💼 Admin:{Colors.NC}     http://localhost:8000/admin/")
    print()
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    print(f"{Colors.RED}⚠️  TO'XTATISH: Ctrl+C bosing{Colors.NC}")
    print(f"{Colors.BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━{Colors.NC}")
    print()

def cleanup(backend_process, frontend_process):
    """Cleanup processes on exit"""
    print()
    print(f"{Colors.YELLOW}🛑 Serverlarni to'xtatish...{Colors.NC}")
    
    # Terminate processes
    if backend_process:
        backend_process.terminate()
    if frontend_process:
        frontend_process.terminate()
    
    # Wait for processes to finish
    if backend_process:
        backend_process.wait(timeout=5)
    if frontend_process:
        frontend_process.wait(timeout=5)
    
    print(f"{Colors.GREEN}✅ Barcha serverlar to'xtatildi!{Colors.NC}")

def main():
    """Main function"""
    backend_process = None
    frontend_process = None
    
    try:
        # Print header
        print_header()
        
        # Check requirements
        if not check_requirements():
            sys.exit(1)
        
        # Start backend
        backend_process = start_backend()
        time.sleep(3)
        
        # Start frontend
        frontend_process = start_frontend()
        time.sleep(2)
        
        # Print success message
        print_success()
        
        # Keep script running and show output
        while True:
            # Check if processes are still running
            if backend_process.poll() is not None:
                print(f"{Colors.RED}❌ Backend jarayoni to'xtadi!{Colors.NC}")
                break
            if frontend_process.poll() is not None:
                print(f"{Colors.RED}❌ Frontend jarayoni to'xtadi!{Colors.NC}")
                break
            
            time.sleep(1)
    
    except KeyboardInterrupt:
        print()
        print(f"{Colors.YELLOW}Ctrl+C aniqlandi...{Colors.NC}")
    
    except Exception as e:
        print(f"{Colors.RED}❌ Xatolik: {e}{Colors.NC}")
    
    finally:
        cleanup(backend_process, frontend_process)

if __name__ == '__main__':
    main()

