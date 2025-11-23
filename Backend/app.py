import os
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required, JWTManager
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)

# Configuración de la base de datos (SQLite para este ejemplo)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///project.db"
app.config["JWT_SECRET_KEY"] = "super-secret-key"  # ¡Cambia esto en producción!

db = SQLAlchemy(app)
CORS(app) # Habilita CORS para permitir peticiones desde React
jwt = JWTManager(app)

# --- MODELOS ---
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(250), nullable=False)
    is_active = db.Column(db.Boolean(), unique=False, nullable=False, default=True)

    def serialize(self):
        return {
            "id": self.id,
            "email": self.email,
            "is_active": self.is_active
            # No serializamos la contraseña por seguridad
        }

# --- RUTAS DE AUTENTICACIÓN ---

@app.route('/signup', methods=['POST'])
def handle_signup():
    body = request.get_json()
    
    # Validaciones básicas
    if body is None:
        return jsonify({"msg": "El cuerpo de la petición está vacío"}), 400
    if 'email' not in body or 'password' not in body:
        return jsonify({"msg": "Debes especificar email y password"}), 400
    
    # Verificar si el usuario ya existe
    user_exist = User.query.filter_by(email=body["email"]).first()
    if user_exist:
        return jsonify({"msg": "Este usuario ya existe"}), 400

    # Crear nuevo usuario (hasheando la contraseña)
    new_user = User(
        email=body['email'],
        password=generate_password_hash(body['password']),
        is_active=True
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"msg": "Usuario creado exitosamente"}), 201

@app.route('/token', methods=['POST'])
def create_token():
    body = request.get_json()
    
    if body is None:
        return jsonify({"msg": "El cuerpo de la petición está vacío"}), 400
        
    # Buscar usuario en la DB
    user = User.query.filter_by(email=body['email']).first()
    
    # Validar usuario y contraseña
    if user is None or not check_password_hash(user.password, body['password']):
        return jsonify({"msg": "Usuario o contraseña incorrectos"}), 401

    # Crear token de acceso
    access_token = create_access_token(identity=user.id)
    return jsonify({ "token": access_token, "user_id": user.id }), 200

@app.route('/private', methods=['GET'])
@jwt_required()
def handle_private():
    # Obtener la identidad del usuario actual desde el token
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    return jsonify({
        "status": "success",
        "message": "Bienvenido a tu área privada",
        "user": user.serialize()
    }), 200

# Inicializar DB y correr server
if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(port=5000, debug=True)