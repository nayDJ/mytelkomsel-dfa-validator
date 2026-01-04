"""
Implementasi Finite Automata untuk Validasi Nomor Telepon MyTelkomsel
"""

class PhoneDFA:
    def __init__(self):
        self.states = {
            'q0': 'Start State', 'q1': 'Got 0', 'q2': 'Got 08',
            'q3': 'Got 081/082/085', 'q4': 'Got 4-digit prefix',
            'q5': 'Digit 5', 'q6': 'Digit 6', 'q7': 'Digit 7',
            'q8': 'Digit 8', 'q9': 'Digit 9', 'q10': 'Digit 10',
            'q11': 'Digit 11 (Min valid)', 'q12': 'Digit 12',
            'q13': 'Digit 13 (Max valid)', 'qF': 'Accept State', 'qR': 'Reject State'
        }
        
        self.valid_prefixes = {
            '0811': 'Telkomsel Simpati', '0812': 'Telkomsel Simpati',
            '0813': 'Telkomsel Simpati', '0821': 'Telkomsel Simpati/AS',
            '0822': 'Telkomsel Simpati/AS', '0823': 'Telkomsel Simpati/AS',
            '0851': 'Telkomsel Kartu AS', '0852': 'Telkomsel Kartu AS',
            '0853': 'Telkomsel Kartu AS'
        }
        
        self.alphabet = set('0123456789')
        self.transitions = {}
        self._build_transition_table()
        
    def _build_transition_table(self):
        for digit in self.alphabet:
            self.transitions[('q0', digit)] = 'q1' if digit == '0' else 'qR'
        
        for digit in self.alphabet:
            self.transitions[('q1', digit)] = 'q2' if digit == '8' else 'qR'
        
        for digit in self.alphabet:
            self.transitions[('q2', digit)] = 'q3' if digit in ['1', '2', '5'] else 'qR'
        
        for digit in self.alphabet:
            self.transitions[('q3', digit)] = 'q4'
        
        states_seq = ['q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12']
        for i, state in enumerate(states_seq):
            for digit in self.alphabet:
                self.transitions[(state, digit)] = states_seq[i + 1] if i < len(states_seq) - 1 else 'q13'
        
        for digit in self.alphabet:
            self.transitions[('q13', digit)] = 'qR'
    
    def validate(self, phone_number):
        current_state = 'q0'
        state_path = [{'state': current_state, 'description': self.states[current_state]}]
        history = []
        
        if not phone_number:
            return {'is_valid': False, 'state_path': state_path, 'message': 'Input kosong',
                    'history': history, 'phone': phone_number}
        
        for i, char in enumerate(phone_number):
            if char not in self.alphabet:
                history.append({'position': i + 1, 'char': char, 'action': f"Karakter '{char}' tidak valid"})
                return {'is_valid': False, 'state_path': state_path,
                        'message': f"Karakter '{char}' tidak valid pada posisi {i+1}",
                        'history': history, 'phone': phone_number}
            
            if (current_state, char) in self.transitions:
                next_state = self.transitions[(current_state, char)]
                
                if i == 3:
                    prefix = phone_number[:4]
                    if prefix not in self.valid_prefixes:
                        return {'is_valid': False, 'state_path': state_path,
                                'message': f"Prefix '{prefix}' tidak valid untuk MyTelkomsel",
                                'history': history, 'phone': phone_number}
                
                current_state = next_state
                state_path.append({'state': current_state, 'description': self.states.get(current_state, 'Unknown')})
                history.append({'position': i + 1, 'char': char, 'from_state': state_path[-2]['state'],
                                'to_state': current_state, 'action': f"Input '{char}' -> {current_state}"})
                
                if current_state == 'qR':
                    return {'is_valid': False, 'state_path': state_path,
                            'message': f"Transisi invalid pada posisi {i+1}",
                            'history': history, 'phone': phone_number}
            else:
                return {'is_valid': False, 'state_path': state_path,
                        'message': f"Tidak ada transisi dari {current_state} dengan input '{char}'",
                        'history': history, 'phone': phone_number}
        
        length = len(phone_number)
        if current_state in ['q11', 'q12', 'q13']:
            prefix = phone_number[:4]
            operator = self.valid_prefixes.get(prefix, 'Unknown')
            return {'is_valid': True, 'state_path': state_path, 'message': 'Nomor valid!',
                    'operator': operator, 'prefix': prefix, 'length': length,
                    'history': history, 'phone': phone_number}
        else:
            return {'is_valid': False, 'state_path': state_path,
                    'message': f"Nomor terlalu pendek (minimal 11 digit, diterima: {length})",
                    'history': history, 'phone': phone_number}
    
    def get_grammar(self):
        return {
            'alphabet': 'Σ = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}',
            'bnf': [
                '<phone> ::= "0" <prefix> <body>',
                '<prefix> ::= "811" | "812" | "813" | "821" | "822" | "823" | "851" | "852" | "853"',
                '<body> ::= <digit>{7,9}',
                '<digit> ::= "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"'
            ],
            'language': 'L = {w | w adalah string nomor telepon MyTelkomsel yang valid}',
            'properties': ['Dimulai dengan "0"',
                           'Diikuti prefix operator valid (0811-0813, 0821-0823, 0851-0853)',
                           'Diikuti 7-9 digit angka', 'Total panjang: 11-13 digit']
        }
    
    def get_valid_prefixes(self):
        return self.valid_prefixes