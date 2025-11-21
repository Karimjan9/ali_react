"""Management command to create default achievements."""
from django.core.management.base import BaseCommand
from apps.gamification.models import Achievement


class Command(BaseCommand):
    help = 'Create default achievements for gamification'

    def handle(self, *args, **kwargs):
        achievements_data = [
            {
                'code': 'first_swap',
                'name': 'Birinchi Swap',
                'description': 'Birinchi swapni muvaffaqiyatli tugatdingiz!',
                'icon': '🎓',
                'credits_reward': 5,
                'required_value': 1
            },
            {
                'code': 'swap_master_5',
                'name': 'Swap Master',
                'description': '5 ta swap tugatdingiz',
                'icon': '⭐',
                'credits_reward': 10,
                'required_value': 5
            },
            {
                'code': 'swap_legend_20',
                'name': 'Swap Legend',
                'description': '20 ta swap tugatdingiz!',
                'icon': '🏆',
                'credits_reward': 25,
                'required_value': 20
            },
            {
                'code': 'teacher_pro',
                'name': 'Oqituvchi Pro',
                'description': '10 ta konikma orgatingiz',
                'icon': '👨‍🏫',
                'credits_reward': 15,
                'required_value': 10
            },
            {
                'code': 'student_eager',
                'name': 'Ishtiyoqli Oquvchi',
                'description': '10 ta konikma organdingiz',
                'icon': '📚',
                'credits_reward': 15,
                'required_value': 10
            },
            {
                'code': 'streak_7',
                'name': '7 Kunlik Streak',
                'description': '7 kun ketma-ket kirish',
                'icon': '🔥',
                'credits_reward': 10,
                'required_value': 7
            },
            {
                'code': 'streak_30',
                'name': '30 Kunlik Streak',
                'description': '30 kun ketma-ket kirish!',
                'icon': '💪',
                'credits_reward': 50,
                'required_value': 30
            },
            {
                'code': 'high_rated',
                'name': 'Yuqori Baho',
                'description': '4.5+ reytingga erishdingiz',
                'icon': '⭐⭐⭐⭐⭐',
                'credits_reward': 20,
                'required_value': 1
            },
            {
                'code': 'referral_3',
                'name': 'Dost Chaqiruvchi',
                'description': '3 ta dost taklif qildingiz',
                'icon': '🤝',
                'credits_reward': 15,
                'required_value': 3
            },
            {
                'code': 'profile_complete',
                'name': 'Toliq Profil',
                'description': 'Profilingizni toldirdingiz',
                'icon': '✅',
                'credits_reward': 5,
                'required_value': 1
            },
            {
                'code': 'skill_collector_10',
                'name': 'Konikma Yiguvchi',
                'description': '10 ta konikma qoshdingiz',
                'icon': '🎯',
                'credits_reward': 10,
                'required_value': 10
            },
            {
                'code': 'early_bird',
                'name': 'Erta Qush',
                'description': 'Ertalab 6:00 dan oldin kirish',
                'icon': '🌅',
                'credits_reward': 3,
                'required_value': 1
            },
        ]

        created_count = 0
        updated_count = 0

        for data in achievements_data:
            achievement, created = Achievement.objects.update_or_create(
                code=data['code'],
                defaults={
                    'name': data['name'],
                    'description': data['description'],
                    'icon': data['icon'],
                    'credits_reward': data['credits_reward'],
                    'required_value': data['required_value'],
                    'is_active': True
                }
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'✅ Created: {achievement.icon} {achievement.name}')
                )
            else:
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f'🔄 Updated: {achievement.icon} {achievement.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n✨ Done! Created: {created_count}, Updated: {updated_count}'
            )
        )

