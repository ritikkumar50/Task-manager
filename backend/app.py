from flask import Flask, jsonify, request, abort
from flask_cors import CORS
from flask_pymongo import PyMongo
from bson.objectid import ObjectId

def create_app(test_config=None):
    app = Flask(__name__)
    CORS(app)

    # MongoDB Configuration
    # Assumes MongoDB is running on localhost:27017
    app.config["MONGO_URI"] = "mongodb://localhost:27017/taskmanager"

    if test_config:
        app.config.update(test_config)

    mongo = PyMongo(app)

    # Helper to convert MongoDB document to JSON-friendly dict
    def normalize_doc(doc):
        if not doc:
            return None
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    @app.get("/")
    def index():
        return jsonify(
            {
                "status": "ok",
                "message": "Task + comments API running with MongoDB",
            }
        )

    # ---- Task CRUD ----

    @app.post("/tasks")
    def create_task():
        data = request.get_json(silent=True) or {}
        title = data.get("title")
        description = data.get("description", "")
        if not title:
            abort(400, description="'title' is required")

        task = {
            "title": title,
            "description": description,
            "completed": False
        }
        
        result = mongo.db.tasks.insert_one(task)
        task["_id"] = result.inserted_id
        
        return jsonify(normalize_doc(task)), 201

    @app.get("/tasks")
    def list_tasks():
        tasks = list(mongo.db.tasks.find())
        return jsonify([normalize_doc(t) for t in tasks])

    @app.get("/tasks/<task_id>")
    def get_task(task_id):
        try:
            oid = ObjectId(task_id)
        except:
            abort(404, description="Invalid Task ID")
            
        task = mongo.db.tasks.find_one({"_id": oid})
        if not task:
            abort(404, description="Task not found")
        return jsonify(normalize_doc(task))

    @app.put("/tasks/<task_id>")
    def update_task(task_id):
        try:
            oid = ObjectId(task_id)
        except:
            abort(404, description="Invalid Task ID")

        data = request.get_json(silent=True) or {}
        update_fields = {}
        
        if "title" in data:
            update_fields["title"] = data["title"]
        if "description" in data:
            update_fields["description"] = data["description"]
        if "completed" in data:
            update_fields["completed"] = data["completed"]
            
        if not update_fields:
            return get_task(task_id)

        result = mongo.db.tasks.update_one(
            {"_id": oid},
            {"$set": update_fields}
        )
        
        if result.matched_count == 0:
            abort(404, description="Task not found")
            
        # Return updated task
        return get_task(task_id)

    @app.patch("/tasks/<task_id>")
    def patch_task(task_id):
        # Same as PUT for MongoDB basically, just strictly update what's sent
        return update_task(task_id)

    @app.delete("/tasks/<task_id>")
    def delete_task(task_id):
        try:
            oid = ObjectId(task_id)
        except:
            abort(404, description="Invalid Task ID")
            
        result = mongo.db.tasks.delete_one({"_id": oid})
        if result.deleted_count == 0:
            abort(404, description="Task not found")
            
        # Also delete associated comments
        mongo.db.comments.delete_many({"task_id": task_id})
            
        return "", 204

    # ---- Comment CRUD ----

    def _ensure_task(task_id):
        try:
            oid = ObjectId(task_id)
        except:
            abort(404, description="Invalid Task ID")
        if not mongo.db.tasks.find_one({"_id": oid}):
             abort(404, description="Task not found")

    @app.get("/tasks/<task_id>/comments")
    def list_comments(task_id):
        _ensure_task(task_id)
        comments = list(mongo.db.comments.find({"task_id": task_id}))
        return jsonify([normalize_doc(c) for c in comments])

    @app.post("/tasks/<task_id>/comments")
    def create_comment(task_id):
        _ensure_task(task_id)
        data = request.get_json(silent=True) or {}
        text = data.get("text")
        if not text:
            abort(400, description="'text' is required")

        comment = {
            "task_id": task_id,
            "text": text
        }
        result = mongo.db.comments.insert_one(comment)
        comment["_id"] = result.inserted_id
        return jsonify(normalize_doc(comment)), 201

    @app.put("/tasks/<task_id>/comments/<comment_id>")
    def update_comment(task_id, comment_id):
        _ensure_task(task_id)
        try:
            oid = ObjectId(comment_id)
        except:
             abort(404, description="Invalid Comment ID")
             
        data = request.get_json(silent=True) or {}
        text = data.get("text")
        if not text:
             return jsonify(normalize_doc(mongo.db.comments.find_one({"_id": oid})))

        result = mongo.db.comments.update_one(
            {"_id": oid, "task_id": task_id},
            {"$set": {"text": text}}
        )
        
        if result.matched_count == 0:
             abort(404, description="Comment not found")
             
        return jsonify(normalize_doc(mongo.db.comments.find_one({"_id": oid})))

    @app.delete("/tasks/<task_id>/comments/<comment_id>")
    def delete_comment(task_id, comment_id):
        _ensure_task(task_id)
        try:
            oid = ObjectId(comment_id)
        except:
             abort(404, description="Invalid Comment ID")
             
        result = mongo.db.comments.delete_one({"_id": oid, "task_id": task_id})
        if result.deleted_count == 0:
            abort(404, description="Comment not found")
        return "", 204

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
