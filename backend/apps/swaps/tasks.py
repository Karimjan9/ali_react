"""
Celery tasks for Swaps app.
"""
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from django.core.mail import send_mail
from django.conf import settings


@shared_task
def send_swap_reminders():
    """Send reminders for upcoming swaps."""
    from .models import SwapCalendarEvent
    
    now = timezone.now()
    
    # 24-hour reminders
    events_24h = SwapCalendarEvent.objects.filter(
        start_time__gte=now,
        start_time__lte=now + timedelta(hours=24),
        reminder_sent_24h=False
    )
    
    for event in events_24h:
        swap = event.swap
        
        # Send email to both participants
        send_mail(
            subject=f'Reminder: Swap in 24 hours - {event.title}',
            message=f'''
            Hi there,
            
            This is a reminder that your skill swap is scheduled in 24 hours:
            
            {event.title}
            Time: {event.start_time.strftime('%Y-%m-%d %H:%M')}
            Duration: {swap.duration_minutes} minutes
            Meeting Link: {event.location}
            
            Don't forget to prepare!
            
            Best regards,
            SkillSwap Team
            ''',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[swap.sender.email, swap.receiver.email],
            fail_silently=True,
        )
        
        event.reminder_sent_24h = True
        event.save()
    
    # 1-hour reminders
    events_1h = SwapCalendarEvent.objects.filter(
        start_time__gte=now,
        start_time__lte=now + timedelta(hours=1),
        reminder_sent_1h=False
    )
    
    for event in events_1h:
        swap = event.swap
        
        send_mail(
            subject=f'Starting Soon: {event.title}',
            message=f'''
            Hi there,
            
            Your skill swap starts in 1 hour:
            
            {event.title}
            Time: {event.start_time.strftime('%Y-%m-%d %H:%M')}
            Meeting Link: {event.location}
            
            See you soon!
            
            Best regards,
            SkillSwap Team
            ''',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[swap.sender.email, swap.receiver.email],
            fail_silently=True,
        )
        
        event.reminder_sent_1h = True
        event.save()


@shared_task
def cleanup_expired_swaps():
    """Mark expired swap requests as expired."""
    from .models import SwapRequest
    
    expired_swaps = SwapRequest.objects.filter(
        status='pending',
        expires_at__lt=timezone.now()
    )
    
    count = expired_swaps.update(status='expired')
    
    return f'Marked {count} swaps as expired'


