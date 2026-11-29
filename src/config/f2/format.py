import glob
import json
import os
import sys


def format_race_results(race_list):
    if not race_list:
        return '[]'
    lines = ['[']
    for i, obj in enumerate(race_list):
        line_str = json.dumps(obj, separators=(', ', ': '), ensure_ascii=False)
        if i < len(race_list) - 1:
            lines.append('                ' + line_str + ',')
        else:
            lines.append('                ' + line_str)
    lines.append('            ]')
    return '\n'.join(lines)


def format_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    if not isinstance(data, list) or not data:
        return

    output_lines = ['[']
    for idx, season_data in enumerate(data):
        lines = [
            '    {',
            '        "season": "' + season_data['season'] + '",',
            '        "round": "' + season_data['round'] + '",',
            '        "raceName": "' + season_data['raceName'] + '",',
            '        "Circuit": {',
            '            "circuitId": "' + season_data['Circuit']['circuitId'] + '",',
            '            "circuitName": "' + season_data['Circuit']['circuitName'] + '"',
            '        },',
            '        "Results": {',
            '            "race1": ' + format_race_results(season_data['Results'].get('race1', [])) + ',',
            '            "race2": ' + format_race_results(season_data['Results'].get('race2', [])),
            '        }',
            '    },' if idx < len(data) - 1 else '    }',
        ]
        output_lines.extend(lines)
    output_lines.append(']')

    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(output_lines) + '\n')

    print(f"Formatted {path} horizontally")


def main():
    if len(sys.argv) > 1:
        targets = [sys.argv[1]]
    elif os.path.exists('results.json'):
        targets = ['results.json']
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        targets = sorted(glob.glob(os.path.join(base_dir, '*', 'results.json')))

    if not targets:
        raise FileNotFoundError("No results.json file found to format")

    for target in targets:
        format_file(target)


if __name__ == '__main__':
    main()
