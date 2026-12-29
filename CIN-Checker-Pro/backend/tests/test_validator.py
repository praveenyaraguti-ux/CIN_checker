import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
os.environ['DB_PATH'] = os.path.join(tempfile.mkdtemp(), 'test.db')

from app import create_app
from app.validators.cin_validator import validate_cin, validate_llpin, validate_entry


class ValidatorTests(unittest.TestCase):
    def test_valid_cin(self):
        r = validate_cin('L65110DL1999PTC099999')
        self.assertTrue(r['valid'])
        self.assertEqual(r['state'], 'Delhi')
        self.assertEqual(r['year'], '1999')
        self.assertEqual(r['listedStatus'], 'Listed')

    def test_lowercase_and_spaces(self):
        self.assertTrue(validate_entry(' l65110dl1999ptc099999 ')['valid'])
        self.assertTrue(validate_entry('L65110 DL1999 PTC099999')['valid'])

    def test_bad_length(self):
        r = validate_cin('INVALID123')
        self.assertFalse(r['valid'])
        self.assertIn('expected 21', r['error'])

    def test_bad_year_and_state_and_class(self):
        self.assertIn('year', validate_cin('L65110DL0001PTC099999')['error'])
        self.assertIn('state', validate_cin('L65110ZZ1999PTC099999')['error'])
        self.assertIn('class', validate_cin('L65110DL1999XXX099999')['error'])

    def test_future_year(self):
        self.assertFalse(validate_cin('L65110DL2999PTC099999')['valid'])

    def test_listing_letter(self):
        self.assertIn('listing', validate_cin('X65110DL1999PTC099999')['error'])

    def test_llpin(self):
        self.assertTrue(validate_entry('AAA-1234')['valid'])
        self.assertTrue(validate_entry('aaa1234')['valid'])
        self.assertFalse(validate_llpin('AA-1234')['valid'])
        self.assertFalse(validate_llpin('AAA-12345')['valid'])


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()
        self.client.delete('/api/history/clear')

    def test_validate_and_history(self):
        res = self.client.post('/api/validate', json={
            'entries': ['L65110DL1999PTC099999', 'AAA-1234', 'bad', 'bad', '']})
        data = res.get_json()
        self.assertEqual(res.status_code, 200)
        self.assertEqual(data['summary']['total'], 3)
        self.assertEqual(data['summary']['duplicatesRemoved'], 1)

        hist = self.client.get('/api/history').get_json()
        self.assertEqual(hist['count'], 3)
        self.assertEqual(self.client.get('/api/history?status=invalid').get_json()['count'], 1)
        self.assertEqual(self.client.get('/api/history?q=AAA').get_json()['count'], 1)

    def test_bad_requests(self):
        self.assertEqual(self.client.post('/api/validate', data='x').status_code, 400)
        self.assertEqual(self.client.post('/api/validate', json={'entries': []}).status_code, 400)
        big = {'entries': [f'AAA-{i:04d}' for i in range(10)] + [f'BBB-{i:04d}' for i in range(500)]}
        self.assertEqual(self.client.post('/api/validate', json=big).status_code, 413)

    def test_export_and_delete(self):
        self.client.post('/api/validate', json={'entries': ['AAA-1234']})
        self.assertIn('AAA-1234', self.client.get('/api/history/export').get_json()['csv'])
        entry_id = self.client.get('/api/history').get_json()['history'][0]['id']
        self.assertEqual(self.client.delete(f'/api/history/{entry_id}').status_code, 200)
        self.assertEqual(self.client.delete(f'/api/history/{entry_id}').status_code, 404)


if __name__ == '__main__':
    unittest.main()
