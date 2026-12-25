const {test}=require('node:test');
const assert=require('node:assert/strict');
const {parse,gmailDraft,videoId}=require('../web/commands');
test('Tharun wake phrase opens YouTube',()=>{
  assert.equal(parse('Hey Tharun, open YouTube').url,'https://www.youtube.com/');
  assert.equal(parse('Hey Tharun Karthik, open YouTube').url,'https://www.youtube.com/');
});
test('browser drafts and video links',()=>{
  assert.equal(new URL(gmailDraft('friend@example.com','hello')).searchParams.get('body'),'hello');
  assert.equal(videoId('https://youtu.be/abcdefghijk'),'abcdefghijk');
});
