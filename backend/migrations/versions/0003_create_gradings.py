"""Create gradings."""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "gradings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("question_id", sa.String(length=4), nullable=False),
        sa.Column("grade", sa.String(length=10), nullable=False),
        sa.Column("graded_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("grade IN ('correct', 'partly', 'incorrect')", name=op.f("ck_gradings_grade")),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name=op.f("fk_gradings_user_id_users"), ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_gradings")),
    )
    op.create_index(op.f("ix_gradings_user_id"), "gradings", ["user_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_gradings_user_id"), table_name="gradings")
    op.drop_table("gradings")
