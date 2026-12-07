"""Create the append-only health measurements table."""

from __future__ import annotations

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "20261208_005_measurements"
down_revision = "20261208_004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "measurements",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("metric_type", sa.String(length=32), nullable=False),
        sa.Column("value_num", sa.Float(), nullable=False),
        sa.Column("value_secondary", sa.Float(), nullable=True),
        sa.Column("unit", sa.String(length=32), nullable=False),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "received_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("tz_offset_minutes", sa.Integer(), nullable=False),
        sa.Column("source_type", sa.String(length=32), nullable=False),
        sa.Column("source_id", sa.String(length=128), nullable=True),
        sa.Column("device_id", sa.String(length=128), nullable=True),
        sa.Column("entry_method", sa.String(length=32), nullable=False),
        sa.Column("quality", sa.String(length=16), nullable=False),
        sa.Column(
            "provenance",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("schema_version", sa.String(length=32), server_default="v1.0", nullable=False),
        sa.Column("dedupe_key", sa.String(length=64), nullable=False),
        sa.Column("corrects_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("is_preferred", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["corrects_id"], ["measurements.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "dedupe_key", name="uq_measurements_user_dedupe_key"),
        sa.CheckConstraint(
            "metric_type IN ('heart_rate', 'steps', 'sleep_duration', 'blood_pressure', "
            "'blood_glucose', 'spo2', 'weight', 'activity_minutes')",
            name="ck_measurements_measurement_metric_type",
        ),
        sa.CheckConstraint(
            "source_type IN ('device', 'health_platform', 'phone_sensor', 'import', 'manual')",
            name="ck_measurements_measurement_source_type",
        ),
        sa.CheckConstraint(
            "entry_method IN ('device_auto', 'platform_sync', 'manual', 'imported')",
            name="ck_measurements_measurement_entry_method",
        ),
        sa.CheckConstraint(
            "quality IN ('unknown', 'valid', 'estimated', 'invalid')",
            name="ck_measurements_measurement_quality",
        ),
    )
    op.create_index(
        "ix_measurements_user_metric_observed",
        "measurements",
        ["user_id", "metric_type", sa.text("observed_at DESC")],
    )


def downgrade() -> None:
    op.drop_index("ix_measurements_user_metric_observed", table_name="measurements")
    op.drop_table("measurements")
