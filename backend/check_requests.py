import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'skillswap.settings')
django.setup()

from apps.users.models import User
from apps.swaps.models import SwapRequest

print('=' * 60)
print('DATABASE STATUS')
print('=' * 60)
print(f'Users: {User.objects.count()}')
print(f'SwapRequests: {SwapRequest.objects.count()}')
print()

if SwapRequest.objects.count() > 0:
    print('Sample requests:')
    for req in SwapRequest.objects.all()[:5]:
        print(f'  - {req.sender.email} -> {req.receiver.email}: {req.status}')
else:
    print('No swap requests found!')
    print()
    print('Creating sample requests...')
    import subprocess
    subprocess.run(['python', 'manage.py', 'create_sample_swaps'])

