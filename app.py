from flask import Flask, render_template, request, jsonify
from dfa_validator import PhoneDFA

app = Flask(__name__)
dfa = PhoneDFA()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/validate', methods=['POST'])
def validate():
    data = request.get_json()
    phone_number = data.get('phone', '')
    result = dfa.validate(phone_number)
    return jsonify(result)

@app.route('/grammar', methods=['GET'])
def get_grammar():
    grammar = dfa.get_grammar()
    return jsonify(grammar)

@app.route('/prefixes', methods=['GET'])
def get_prefixes():
    prefixes = dfa.get_valid_prefixes()
    return jsonify(prefixes)

if __name__ == '__main__':
    app.run(debug=True, port=5000)