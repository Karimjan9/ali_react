"""Management command to create sample swap requests for testing."""
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User
from apps.skills.models import Skill
from apps.swaps.models import SwapRequest


class Command(BaseCommand):
    help = 'Create sample swap requests for testing'

    def handle(self, *args, **kwargs):
        self.stdout.write('Creating sample swap requests...')
        
        # Get or create test users
        try:
            # Get the first user (you)
            user1 = User.objects.first()
            if not user1:
                self.stdout.write(self.style.ERROR('No users found. Please register first.'))
                return
            
            # Create a second test user if doesn't exist
            user2, created = User.objects.get_or_create(
                email='test_teacher@skillswap.com',
                defaults={
                    'full_name': 'Test Teacher',
                    'skill_credits': 10.0,
                }
            )
            if created:
                user2.set_password('password123')
                user2.save()
                self.stdout.write(self.style.SUCCESS(f'✅ Created test user: {user2.email}'))
            
            # Create or get skills
            skill1, _ = Skill.objects.get_or_create(
                user=user2,
                name='Python Programming',
                defaults={
                    'level': 'expert',
                    'description': 'Advanced Python development',
                    'can_teach': True,
                    'ai_score': 95
                }
            )
            
            skill2, _ = Skill.objects.get_or_create(
                user=user2,
                name='JavaScript & React',
                defaults={
                    'level': 'advanced',
                    'description': 'Modern web development',
                    'can_teach': True,
                    'ai_score': 88
                }
            )
            
            skill3, _ = Skill.objects.get_or_create(
                user=user2,
                name='UI/UX Design',
                defaults={
                    'level': 'intermediate',
                    'description': 'User interface design',
                    'can_teach': True,
                    'ai_score': 82
                }
            )
            
            # Your offered skills
            your_skill1, _ = Skill.objects.get_or_create(
                user=user1,
                name='Django Backend',
                defaults={
                    'level': 'advanced',
                    'description': 'Django REST Framework',
                    'can_teach': True,
                    'ai_score': 85
                }
            )
            
            your_skill2, _ = Skill.objects.get_or_create(
                user=user1,
                name='Mobile Development',
                defaults={
                    'level': 'intermediate',
                    'description': 'React Native',
                    'can_teach': True,
                    'ai_score': 78
                }
            )
            
            # Create sample swap requests
            requests_data = [
                {
                    'sender': user1,
                    'receiver': user2,
                    'skill_offered': your_skill1,
                    'skill_requested': skill1,
                    'message': 'Salom! Python o\'rganishni juda xohlayman. Django bilan tajribam bor, almashsak bo\'ladimi?',
                    'duration_minutes': 60,
                    'proposed_date': timezone.now() + timedelta(days=2),
                },
                {
                    'sender': user1,
                    'receiver': user2,
                    'skill_offered': your_skill2,
                    'skill_requested': skill2,
                    'message': 'React o\'rganmoqchiman. Mobile development bilan yordam bera olaman. Qanday?',
                    'duration_minutes': 90,
                    'proposed_date': timezone.now() + timedelta(days=3),
                },
                {
                    'sender': user1,
                    'receiver': user2,
                    'skill_offered': your_skill1,
                    'skill_requested': skill3,
                    'message': 'UI/UX dizaynni chuqurroq o\'rganishni xohlayman. Backend bo\'yicha yordam bera olaman.',
                    'duration_minutes': 120,
                    'proposed_date': timezone.now() + timedelta(days=1),
                },
            ]
            
            created_count = 0
            for data in requests_data:
                # Check if similar request already exists
                existing = SwapRequest.objects.filter(
                    sender=data['sender'],
                    receiver=data['receiver'],
                    skill_requested=data['skill_requested'],
                    status='pending'
                ).first()
                
                if not existing:
                    swap = SwapRequest.objects.create(
                        **data,
                        expires_at=timezone.now() + timedelta(days=7)
                    )
                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(
                            f'✅ Created: {swap.sender.full_name} -> {swap.receiver.full_name} ({swap.skill_requested.name})'
                        )
                    )
            
            if created_count == 0:
                self.stdout.write(self.style.WARNING('ℹ️  Sample requests already exist'))
            else:
                self.stdout.write(
                    self.style.SUCCESS(f'\n✨ Created {created_count} sample swap requests!')
                )
                self.stdout.write('\n📋 To view them:')
                self.stdout.write('   1. Login as test_teacher@skillswap.com (password: password123)')
                self.stdout.write('   2. Go to /requests')
                self.stdout.write('   3. Check "Kelgan Arizalar" tab')
            
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Error: {str(e)}'))

