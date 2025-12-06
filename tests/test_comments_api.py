import json
import os
import sys

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend import create_app


def create_test_app():
    # fresh in-memory data for each test run
    return create_app(
        {
            "TESTING": True,
            "TASKS": {},
            "COMMENTS": {},
            "NEXT_TASK_ID": 1,
            "NEXT_COMMENT_ID": 1,
        }
    )


def _create_sample_task(client, title="Sample task"):
    resp = client.post("/tasks", json={"title": title, "description": "desc"})
    assert resp.status_code == 201
    return resp.get_json()["id"]


def test_create_comment_for_existing_task():
    app = create_test_app()
    client = app.test_client()

    task_id = _create_sample_task(client)

    resp = client.post(f"/tasks/{task_id}/comments", json={"text": "First comment"})
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["task_id"] == task_id
    assert data["text"] == "First comment"


def test_create_comment_missing_text_returns_400():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    resp = client.post(f"/tasks/{task_id}/comments", json={})
    assert resp.status_code == 400


def test_create_comment_for_nonexistent_task_returns_404():
    app = create_test_app()
    client = app.test_client()

    resp = client.post("/tasks/999/comments", json={"text": "hello"})
    assert resp.status_code == 404


def test_list_comments_for_task():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    client.post(f"/tasks/{task_id}/comments", json={"text": "c1"})
    client.post(f"/tasks/{task_id}/comments", json={"text": "c2"})

    resp = client.get(f"/tasks/{task_id}/comments")
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data) == 2
    texts = {c["text"] for c in data}
    assert texts == {"c1", "c2"}


def test_update_comment_happy_path():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    create_resp = client.post(
        f"/tasks/{task_id}/comments", json={"text": "original"}
    )
    comment_id = create_resp.get_json()["id"]

    update_resp = client.put(
        f"/tasks/{task_id}/comments/{comment_id}", json={"text": "updated"}
    )
    assert update_resp.status_code == 200
    data = update_resp.get_json()
    assert data["id"] == comment_id
    assert data["text"] == "updated"


def test_update_comment_not_found():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    resp = client.put(f"/tasks/{task_id}/comments/999", json={"text": "x"})
    assert resp.status_code == 404


def test_delete_comment_happy_path():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    create_resp = client.post(
        f"/tasks/{task_id}/comments", json={"text": "to be deleted"}
    )
    comment_id = create_resp.get_json()["id"]

    del_resp = client.delete(f"/tasks/{task_id}/comments/{comment_id}")
    assert del_resp.status_code == 204

    list_resp = client.get(f"/tasks/{task_id}/comments")
    assert list_resp.status_code == 200
    assert list_resp.get_json() == []


def test_delete_comment_not_found():
    app = create_test_app()
    client = app.test_client()
    task_id = _create_sample_task(client)

    resp = client.delete(f"/tasks/{task_id}/comments/999")
    assert resp.status_code == 404
