from django.core.management.base import BaseCommand
from properties.models import Property


class Command(BaseCommand):
    help = 'Populate database with sample properties'

    def handle(self, *args, **kwargs):
        sample_properties = [
            {
                'title': 'The Azure Penthouse',
                'description': 'An exquisite sky sanctuary featuring floor-to-ceiling glass walls, a private infinity terrace, and smart home automation. Located in the prestigious Glass District with 360° city panoramas.',
                'image_url': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
            },
            {
                'title': 'Willow Creek Manor',
                'description': 'A charming countryside estate surrounded by ancient willows and blooming meadows. Features a grand conservatory, library with fireplace, and a serene koi pond garden.',
                'image_url': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
            },
            {
                'title': 'Santorini Dreams Villa',
                'description': 'A breathtaking coastal retreat with whitewashed walls, azure domes, and uninterrupted Mediterranean views. Private pool, outdoor dining pergola, and direct beach access.',
                'image_url': 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
            },
            {
                'title': 'Alpine Haven Chalet',
                'description': 'Nestled among snow-capped peaks, this timber-frame chalet offers a cozy alpine escape. Features a stone hearth, heated floors, sauna, and ski-in/ski-out access.',
                'image_url': 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=80',
            },
            {
                'title': 'The Garden Loft',
                'description': 'A botanical urban oasis with living walls, rooftop vegetable garden, and sustainable design. Industrial-chic interiors meet lush greenery in this architectural masterpiece.',
                'image_url': 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
            },
        ]

        # Clear existing properties for fresh data
        Property.objects.all().delete()
        
        created_count = 0
        for prop_data in sample_properties:
            property_obj = Property.objects.create(
                title=prop_data['title'],
                description=prop_data['description'],
                image_url=prop_data['image_url']
            )
            created_count += 1
            self.stdout.write(self.style.SUCCESS(f'Created: {property_obj.title}'))

        self.stdout.write(self.style.SUCCESS(f'\nSuccessfully created {created_count} properties!'))
