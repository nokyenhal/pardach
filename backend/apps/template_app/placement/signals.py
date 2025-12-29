from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import UserTemplate, UserPiece, UserSection


@receiver(post_save, sender=UserTemplate)
def bootstrap_user_template(sender, instance, created, **kwargs):
    if not created:
        return
    # برای هر PieceSpec/SectionSpec مربوط به Template، رکورد user-همتای آن ساخته شود
    template = instance.template
    for piece in template.pieces.all():
        up = UserPiece.objects.create(user_template=instance, piece_spec=piece)
        for section in piece.sections.all():
            UserSection.objects.create(user_piece=up, section_spec=section, selected=not section.is_optional)
