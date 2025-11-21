"""
Celery configuration for SkillSwap project.
"""
import os
from celery import Celery
from celery.schedules import crontab

# Set the default Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'skillswap.settings')

app = Celery('skillswap')

# Load configuration from Django settings
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks from all installed apps
app.autodiscover_tasks()

# Periodic tasks
app.conf.beat_schedule = {
    'send-swap-reminders': {
        'task': 'apps.swaps.tasks.send_swap_reminders',
        'schedule': crontab(minute='*/30'),  # Every 30 minutes
    },
    'update-skill-scores': {
        'task': 'apps.ai_engine.tasks.update_all_skill_scores',
        'schedule': crontab(hour='2', minute='0'),  # Daily at 2 AM
    },
    'cleanup-expired-swaps': {
        'task': 'apps.swaps.tasks.cleanup_expired_swaps',
        'schedule': crontab(hour='3', minute='0'),  # Daily at 3 AM
    },
}

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')


