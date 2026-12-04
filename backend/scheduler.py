from apscheduler.schedulers.blocking import BlockingScheduler
from zoneinfo import ZoneInfo

from services.scheduler_service import (
    check_and_send_reminders
)


scheduler = BlockingScheduler(
    timezone=ZoneInfo("Asia/Ulaanbaatar")
)


scheduler.add_job(
    check_and_send_reminders,
    trigger="interval",
    minutes=30,
    id="ahui_automatic_reminders",
    max_instances=1,
    coalesce=True,
    replace_existing=True
)


if __name__ == "__main__":

    print("[AHUI] Automatic scheduler started")

    try:

        check_and_send_reminders()

        scheduler.start()

    except (KeyboardInterrupt, SystemExit):

        print("[AHUI] Scheduler stopped")