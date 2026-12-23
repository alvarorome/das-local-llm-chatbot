from django.db import migrations, models


def set_usage_limit_to_1000(apps, schema_editor):
    Usage = apps.get_model("chats", "Usage")
    Usage.objects.all().update(messages_limit=1000)


class Migration(migrations.Migration):

    dependencies = [
        ("chats", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="usage",
            name="messages_limit",
            field=models.IntegerField(default=1000),
        ),
        migrations.RunPython(
            set_usage_limit_to_1000,
            migrations.RunPython.noop,
        ),
    ]
