const indent = (json, spaces) => json.replaceAll('\n', '\n' + ' '.repeat(spaces));


export const chatExamples = {
    'Node.js': {
        mode: 'javascript',
        hint: 'Uses built-in fetch in Node.js 18+.',
        code: (url, body)=>`async function sendMessage() {
  const response = await fetch(${url}, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(${indent(body, 4)})
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.err || response.statusText);
  console.log(result.data.message);
}

sendMessage().catch(console.error);`,
    },
    'JavaScript - Axios': {
        mode: 'javascript',
        hint: 'Install Axios with npm install axios.',
        code: (url, body) => `import axios from "axios";

async function sendMessage() {
  const { data: result } = await axios.post(${url}, ${indent(body, 2)});
  console.log(result.data.message);
}

sendMessage().catch(console.error);`,
    },
    Python: {
        mode: 'python',
        hint: 'Uses the Python 3 standard library.',
        code: (url, body) => `import json
from urllib.request import Request, urlopen

payload = ${body}
request = Request(
    ${url},
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json"},
    method="POST",
)

with urlopen(request) as response:
    result = json.load(response)
    print(result["data"]["message"])`,
    },
    PHP: {
        mode: 'php',
        hint: 'Requires the PHP cURL extension.',
        code: (url, body) => `<?php
$payload = <<<'JSON'
${body}
JSON;

$ch = curl_init(${url});
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_RETURNTRANSFER => true,
]);

$response = curl_exec($ch);
if ($response === false) {
    throw new RuntimeException(curl_error($ch));
}
$result = json_decode($response, true);
echo $result['data']['message'] ?? $result['err'] ?? 'Chat request failed';`,
    },
    'Dart - http': {
        mode: 'dart',
        hint: 'Install the HTTP package with dart pub add http.',
        code: (url, body) => `import 'dart:convert';
import 'package:http/http.dart' as http;

Future<void> main() async {
  final response = await http.post(
    Uri.parse(${url}),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode(${indent(body, 4)}),
  );

  final result = jsonDecode(utf8.decode(response.bodyBytes));
  print(result['err'] ?? result['data']['message']);
}`,
    },
    Kotlin: {
        mode: 'kotlin',
        hint: 'Uses the JVM HTTP client on JDK 11+.',
        code: (url, body) => `import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

fun main() {
    val payload = """
        ${indent(body, 8)}
    """.trimIndent()

    val request = HttpRequest.newBuilder(URI.create(${url}))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString(payload))
        .build()

    val response = HttpClient.newHttpClient()
        .send(request, HttpResponse.BodyHandlers.ofString())
    println(response.body())
}`,
    },
    Golang: {
        mode: 'golang',
        hint: 'Uses the Go standard library.',
        code: (url, body) => `package main

import (
    "io"
    "log"
    "net/http"
    "os"
    "strings"
)

func main() {
    url := ${url}
    payload := \`${indent(body, 4)}\`

    resp, err := http.Post(url, "application/json", strings.NewReader(payload))
    if err != nil {
        log.Fatal(err)
    }
    defer resp.Body.Close()
    io.Copy(os.Stdout, resp.Body)
}`,
    },
};
