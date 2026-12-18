from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client(tmp_path: Path) -> TestClient:
    (tmp_path / "index.html").write_text("<h1>Landing page</h1>")
    (tmp_path / "robots.txt").write_text("User-agent: *")
    (tmp_path / "health").write_text("a file, not the health check")
    return TestClient(create_app(tmp_path))


def test_the_root_serves_the_landing_page(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert "Landing page" in response.text
    assert client.head("/").status_code == 200


def test_files_of_the_build_are_served(client: TestClient) -> None:
    assert client.get("/robots.txt").text == "User-agent: *"


def test_routes_win_over_files(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("path", ["/missing", "/docs", "/openapi.json"])
def test_unknown_paths_are_not_found(client: TestClient, path: str) -> None:
    assert client.get(path, headers={"accept": "text/html"}).status_code == 404


def test_the_api_works_without_a_build(tmp_path: Path) -> None:
    client = TestClient(create_app(tmp_path / "missing"))
    assert client.get("/health").status_code == 200
    assert client.get("/").status_code == 404
